import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdLock } from '#households/services/household_lock';
import {
	convertQuantity,
	defaultState,
	EXPIRY_KIND_VALUES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import { validateExpiryDate, type InvalidExpiryDateError } from '#inventory/domain/expiry';
import { Ingredient } from '#inventory/domain/ingredient';
import { IngredientIdentifier } from '#inventory/domain/ingredient_identifier';
import { findProduct } from '#inventory/domain/pantry_product';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { IngredientRepository } from '#inventory/repositories/ingredient_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type AddIngredientResult = Result<Ingredient, HouseholdNotFoundError | InvalidExpiryDateError>;

/**
 * The quantity becomes a batch, with the expiry date if any. A product the
 * pantry already keeps in that state gets it, and only a new one, or one
 * counted in a unit that does not convert, becomes another ingredient.
 */
@inject()
export class AddIngredient {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		name: vine.string().trim().minLength(1).maxLength(100),
		quantity: vine.number().positive(),
		unit: vine.enum(INGREDIENT_UNIT_VALUES),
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
		private readonly pantryProducts: PantryProductsQuery,
		private readonly ingredients: IngredientRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof AddIngredient.validator>): Promise<AddIngredientResult> {
		const { householdId, name, unit, category, expiryKind, ...details } = await AddIngredient.validator.validate(input);
		const state = details.state ?? defaultState(category);
		const expiresOn = details.expiresOn ? validateExpiryDate(details.expiresOn) : ok(null);

		if (!expiresOn.ok) {
			return expiresOn;
		}

		return this.transactions.run(async (): Promise<AddIngredientResult> => {
			await this.household.acquire(householdId);
			const products = await this.pantryProducts.execute(actor, householdId);

			if (!products) {
				return err({ type: 'household_not_found' });
			}

			const product = findProduct(
				products.filter((candidate) => convertQuantity(1, unit, candidate.unit) !== null),
				name,
				state,
			);

			const known = product ? await this.ingredients.lock(householdId, product.id) : null;
			const now = new Date();

			const ingredient =
				known ??
				Ingredient.create({
					id: IngredientIdentifier.generate(),
					householdId,
					name,
					unit,
					category,
					state,
					lowStockThreshold: details.lowStockThreshold ?? 0,
					lastBatchQuantity: null,
					batches: [],
					createdAt: now,
					updatedAt: now,
				});

			const quantity = convertQuantity(details.quantity, unit, ingredient.unit);

			const stocked = quantity
				? ingredient.withBatch({ quantity, expiresOn: expiresOn.value, expiryKind }, now)
				: ingredient;

			await (known ? this.ingredients.update(stocked) : this.ingredients.insert(stocked));

			return ok(stocked);
		});
	}
}
