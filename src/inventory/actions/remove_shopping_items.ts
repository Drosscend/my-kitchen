import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { ShoppingItem } from '#inventory/domain/shopping_item';
import type { InferInput } from '@vinejs/vine/types';

type RemoveShoppingItemsResult = Result<ShoppingItem[], HouseholdNotFoundError>;

/**
 * An item already gone is no error: the list ends up the same. Returns the
 * items removed, to offer to put them back.
 */
@inject()
export class RemoveShoppingItems {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		ids: vine.array(vine.string()).minLength(1),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly shoppingItems: ShoppingItemRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof RemoveShoppingItems.validator>,
	): Promise<RemoveShoppingItemsResult> {
		const { householdId, ids } = await RemoveShoppingItems.validator.validate(input);

		return this.transactions.run(async (): Promise<RemoveShoppingItemsResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			const listed = await this.shoppingItems.listForHousehold(householdId);
			const removed = listed.filter((item) => ids.includes(item.id));
			await this.shoppingItems.delete(
				householdId,
				removed.map((item) => item.id),
			);

			return ok(removed);
		});
	}
}
