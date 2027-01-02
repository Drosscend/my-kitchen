import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { CONTAINER_VALUES, EXPIRY_KIND_VALUES, INGREDIENT_UNIT_VALUES } from '#inventory/domain/catalog';
import { validateExpiryDate, type InvalidExpiryDateError } from '#inventory/domain/expiry';
import { IngredientRepository } from '#inventory/repositories/ingredient_repository';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { StockWriter, type StockChange } from '#inventory/services/stock_writer';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InvalidPackError } from '#inventory/domain/amount';
import type { IncompatibleUnitError, IngredientNotFoundError } from '#inventory/domain/ingredient';
import type { InferInput } from '@vinejs/vine/types';

type RestoreIngredientBatchResult = Result<
	StockChange,
	HouseholdNotFoundError | IngredientNotFoundError | InvalidExpiryDateError | InvalidPackError | IncompatibleUnitError
>;

/**
 * Puts a removed batch back. An undo also takes off the list the item its removal had put there.
 */
@inject()
export class RestoreIngredientBatch {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
		quantity: vine.number().positive(),
		unit: vine.enum(INGREDIENT_UNIT_VALUES),
		container: vine.enum(CONTAINER_VALUES).nullable(),
		size: vine.number().positive().nullable(),
		expiresOn: vine
			.string()
			.regex(/^\d{4}-\d{2}-\d{2}$/)
			.nullable(),
		expiryKind: vine.enum(EXPIRY_KIND_VALUES).optional(),
		reason: vine.enum(['correction', 'undo']),
		listedId: vine.string().optional(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly ingredients: IngredientRepository,
		private readonly shoppingItems: ShoppingItemRepository,
		private readonly stock: StockWriter,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof RestoreIngredientBatch.validator>,
	): Promise<RestoreIngredientBatchResult> {
		const { householdId, id, reason, listedId, ...batch } = await RestoreIngredientBatch.validator.validate(input);
		const expiresOn = batch.expiresOn ? validateExpiryDate(batch.expiresOn) : ok(null);

		if (!expiresOn.ok) {
			return expiresOn;
		}

		return this.transactions.run(async (): Promise<RestoreIngredientBatchResult> => {
			await this.household.acquire(householdId);
			const ingredient = await this.ingredients.lock(householdId, id);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			if (!ingredient) {
				return err({ type: 'ingredient_not_found' });
			}

			const restored = ingredient.withBatch(batch, new Date());

			if (!restored.ok) {
				return restored;
			}

			const items = await this.shoppingItems.listForHousehold(householdId);
			const listed = items.filter((item) => item.id === listedId && item.askedBy === 'pantry' && !item.taken);
			await this.shoppingItems.takeOff(householdId, listed);
			const change = await this.stock.save(actor, ingredient, restored.value, reason);

			return ok(change);
		});
	}
}
