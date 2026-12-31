import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { AISLE_VALUES, aisleOf } from '#inventory/domain/aisle';
import { isHouseholdProduct } from '#inventory/domain/product_dictionary';
import { neighbourCategory, placesAfterMove, placesWith } from '#inventory/domain/shopping_place';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { ShoppingPlaceRepository } from '#inventory/repositories/shopping_place_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { ShoppingItemNotFoundError } from '#inventory/domain/shopping_item';
import type { InferInput } from '@vinejs/vine/types';

type MoveShoppingItemResult = Result<null, HouseholdNotFoundError | ShoppingItemNotFoundError>;

/**
 * The aisle of an item is where the household finds it: its category stays, unless nobody ever gave it one.
 */
@inject()
export class MoveShoppingItem {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
		aisle: vine.enum(AISLE_VALUES),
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
		const { householdId, id, aisle, previousId } = await MoveShoppingItem.validator.validate(input);

		return this.transactions.run(async (): Promise<MoveShoppingItemResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			const listed = await this.shoppingItems.listForHousehold(householdId);
			const remembered = await this.shoppingPlaces.listForHousehold(householdId);
			const { places, placeOf } = placesWith(remembered, listed);
			const item = listed.find((candidate) => candidate.id === id);
			const from = item && placeOf.get(item);
			const previousItem = listed.find((candidate) => candidate.id === previousId);
			const previous = (previousItem && placeOf.get(previousItem)) ?? null;

			const isPreviousElsewhere = previousId !== null && previous?.aisle !== aisle;

			if (!item || !from || isPreviousElsewhere) {
				return err({ type: 'shopping_item_not_found' });
			}

			const isUnknown =
				item.ingredientId === null && item.category === 'other' && !isHouseholdProduct(item.name, actor.locale);

			const moved = isUnknown ? item.with({ category: neighbourCategory(places, aisle, previous) }) : item;

			if (moved.category !== item.category) {
				await this.shoppingItems.update(moved);
			}

			const to = { ...from, category: moved.category, usualAisle: aisleOf(moved.category, moved.state), aisle };
			await this.shoppingPlaces.replace(householdId, placesAfterMove(places, from, to, previous));

			return ok(null);
		});
	}
}
