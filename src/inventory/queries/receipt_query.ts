import { inject } from '@adonisjs/core';
import { today } from '#core/dates';
import { itemsBoughtAs } from '#inventory/domain/pantry_product';
import { isRecentPurchase } from '#inventory/domain/receipt';
import { ReceiptsToCheckQuery, type ReceiptToCheck } from '#inventory/queries/receipts_to_check_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { ReceiptLine } from '#inventory/domain/receipt';

export interface ReceiptView extends ReceiptToCheck {
	lines: (ReceiptLine & {
		isListed: boolean;
		/**
		 * What a member most likely puts in the pantry: the food, what the list wanted and what the pantry already knows.
		 */
		isStocked: boolean;
	})[];
}

@inject()
export class ReceiptQuery {
	constructor(
		private readonly receiptsToCheck: ReceiptsToCheckQuery,
		private readonly shoppingList: ShoppingListQuery,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier, id: string): Promise<ReceiptView | null> {
		const receipts = await this.receiptsToCheck.execute(actor, householdId);
		const receipt = receipts?.find((candidate) => candidate.id === id);
		const items = await this.shoppingList.execute(actor, householdId);

		if (!receipt || !items) {
			return null;
		}

		const isRecent = isRecentPurchase(receipt.boughtOn, today(actor.timeZone));

		return {
			...receipt,
			lines: receipt.lines.map((line) => {
				const { productId, name, isFood } = line;
				const isListed = isRecent && itemsBoughtAs(items, { ingredientId: productId, name }).length > 0;

				return { ...line, isListed, isStocked: isRecent && (isFood || isListed || productId !== null) };
			}),
		};
	}
}
