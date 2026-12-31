import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdLock } from '#households/services/household_lock';
import { amountOf, type InvalidPackError } from '#inventory/domain/amount';
import {
	CONTAINER_VALUES,
	defaultState,
	EXPIRY_KIND_VALUES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import {
	validateNewExpiryDate,
	type InvalidExpiryDateError,
	type MissingExpiryDateError,
} from '#inventory/domain/expiry';
import { Ingredient, NO_PACK } from '#inventory/domain/ingredient';
import { IngredientIdentifier } from '#inventory/domain/ingredient_identifier';
import { findProduct } from '#inventory/domain/pantry_product';
import { StockChanged } from '#inventory/events/stock_changed';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { IngredientRepository } from '#inventory/repositories/ingredient_repository';
import { StockWriter } from '#inventory/services/stock_writer';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type AddIngredientResult = Result<
	Ingredient,
	HouseholdNotFoundError | InvalidExpiryDateError | MissingExpiryDateError | InvalidPackError
>;

/**
 * A product the pantry already keeps in that state gets the quantity; one that cannot be counted with it becomes another
 * ingredient.
 */
@inject()
export class AddIngredient {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		name: vine.string().trim().minLength(1).maxLength(100),
		quantity: vine.number().positive(),
		unit: vine.enum(INGREDIENT_UNIT_VALUES),
		container: vine.enum(CONTAINER_VALUES).nullable().optional(),
		size: vine.number().positive().nullable().optional(),
		category: vine.enum(INGREDIENT_CATEGORY_VALUES),
		state: vine.enum(INGREDIENT_STATE_VALUES).optional(),
		lowStockThreshold: vine.number().min(0).optional(),
		expiresOn: vine
			.string()
			.regex(/^\d{4}-\d{2}-\d{2}$/)
			.nullable()
			.optional(),
		expiryKind: vine.enum(EXPIRY_KIND_VALUES).optional(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly settings: InventorySettingsQuery,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly ingredients: IngredientRepository,
		private readonly stock: StockWriter,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof AddIngredient.validator>): Promise<AddIngredientResult> {
		const { householdId, name, category, lowStockThreshold, ...batch } = await AddIngredient.validator.validate(input);
		const state = batch.state ?? defaultState(category);
		const amount = amountOf(batch);

		if (!amount.ok) {
			return amount;
		}

		return this.transactions.run(async (): Promise<AddIngredientResult> => {
			await this.household.acquire(householdId);
			const settings = await this.settings.execute(actor, householdId);
			const products = await this.pantryProducts.execute(actor, householdId);

			if (!settings || !products) {
				return err({ type: 'household_not_found' });
			}

			const expiresOn = validateNewExpiryDate({ name, state }, batch.expiresOn, settings.tracksExpiry);

			if (!expiresOn.ok) {
				return expiresOn;
			}

			const { unit } = amount.value;

			const product =
				findProduct(
					products.filter((candidate) => candidate.unit === unit),
					name,
					state,
				) ?? findProduct(products, name, state);

			const known = product ? await this.ingredients.lock(householdId, product.id) : null;
			const now = new Date();
			const purchase = { ...batch, expiresOn: expiresOn.value };
			const restocked = known?.withBatch(purchase, now);

			const created = Ingredient.create({
				id: IngredientIdentifier.generate(),
				householdId,
				name,
				unit,
				category,
				state,
				lowStockThreshold: 0,
				lastPack: NO_PACK,
				batches: [],
				createdAt: now,
				updatedAt: now,
			}).withBatch(purchase, now);

			const stocked = restocked?.ok ? restocked : created;

			if (!stocked.ok) {
				throw new Error(`Cannot stock a validated purchase: ${stocked.error.type}`);
			}

			const ingredient =
				lowStockThreshold !== undefined && stocked.value.unit === unit
					? stocked.value.with({ lowStockThreshold }, now)
					: stocked.value;

			await (restocked?.ok ? this.ingredients.update(ingredient) : this.ingredients.insert(ingredient));
			await this.stock.linkItem(ingredient);
			await StockChanged.dispatch(actor, householdId);

			return ok(ingredient);
		});
	}
}
