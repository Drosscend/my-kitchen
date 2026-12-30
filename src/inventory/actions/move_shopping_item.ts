import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { aisleOf } from '#inventory/domain/aisle';
import { placesAfterMove, placesWith } from '#inventory/domain/shopping_place';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { ShoppingPlaceRepository } from '#inventory/repositories/shopping_place_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { ShoppingItemNotFoundError } from '#inventory/domain/shopping_item';
import type { InferInput } from '@vinejs/vine/types';

type MoveShoppingItemResult = Result<null, HouseholdNotFoundError | ShoppingItemNotFoundError>;

@inject()
export class MoveShoppingItem {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
		previousId: vine.string().nullable(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly shoppingItems: ShoppingItemRepository,
		private readonly shoppingPlaces: ShoppingPlaceRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof MoveShoppingItem.validator>): Promise<MoveShoppingItemResult> {
		const { householdId, id, previousId } = await MoveShoppingItem.validator.validate(input);

		return this.transactions.run(async (): Promise<MoveShoppingItemResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			const listed = await this.shoppingItems.listForHousehold(householdId);
			const moved = listed.find((item) => item.id === id);

			if (!moved) {
				return err({ type: 'shopping_item_not_found' });
			}

			const aisle = aisleOf(moved.category, moved.state);
			const neighbours = listed.filter((item) => aisleOf(item.category, item.state) === aisle);
			const previous = neighbours.find((item) => item.id === previousId);

			if (previousId !== null && !previous) {
				return err({ type: 'shopping_item_not_found' });
			}

			const places = await this.shoppingPlaces.listForAisle(householdId, aisle);

			await this.shoppingPlaces.replaceAisle(
				householdId,
				aisle,
				placesAfterMove(placesWith(places, neighbours), moved.name, previous?.name ?? null),
			);

			return ok(null);
		});
	}
}
