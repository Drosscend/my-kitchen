import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import {
	CONTAINER_VALUES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InvalidPackError } from '#inventory/domain/amount';
import type { ShoppingItem, ShoppingItemNotFoundError } from '#inventory/domain/shopping_item';
import type { InferInput } from '@vinejs/vine/types';

type UpdateShoppingItemResult = Result<
	ShoppingItem,
	HouseholdNotFoundError | ShoppingItemNotFoundError | InvalidPackError
>;

@inject()
export class UpdateShoppingItem {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
		quantity: vine.number().positive().optional(),
		unit: vine.enum(INGREDIENT_UNIT_VALUES).optional(),
		container: vine.enum(CONTAINER_VALUES).nullable().optional(),
		size: vine.number().positive().nullable().optional(),
		category: vine.enum(INGREDIENT_CATEGORY_VALUES).optional(),
		state: vine.enum(INGREDIENT_STATE_VALUES).optional(),
		isInBasket: vine.boolean().optional(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly shoppingItems: ShoppingItemRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof UpdateShoppingItem.validator>,
	): Promise<UpdateShoppingItemResult> {
		const { householdId, id, ...changes } = await UpdateShoppingItem.validator.validate(input);

		return this.transactions.run(async (): Promise<UpdateShoppingItemResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			const item = await this.shoppingItems.findInHousehold(householdId, id);

			if (!item) {
				return err({ type: 'shopping_item_not_found' });
			}

			const updated = item.with(changes);

			if (updated.ok) {
				await this.shoppingItems.update(updated.value);
			}

			return updated;
		});
	}
}
