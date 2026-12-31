import { inject } from '@adonisjs/core';
import { today } from '#core/dates';
import { itemsBoughtAs } from '#inventory/domain/pantry_product';
import { plainName } from '#inventory/domain/product_match';
import { isRecentPurchase } from '#inventory/domain/receipt';
import { ReceiptsToCheckQuery, type ReceiptToCheck } from '#inventory/queries/receipts_to_check_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { Amount } from '#inventory/domain/amount';
import type { IngredientCategory, IngredientState } from '#inventory/domain/catalog';
import type { ReceiptLine } from '#inventory/domain/receipt';

export interface ReceiptView extends ReceiptToCheck {
	lines: (ReceiptLine & {
		/**
		 * What a member most likely puts in the pantry: the food, what the list wanted and what the pantry already knows.
		 */
		isStocked: boolean;
	})[];
	/**
	 * What a line may be under another name: once linked, it takes the one of the list.
	 */
	basket: {
		id: string;
		name: string;
		productId: string | null;
		category: IngredientCategory;
		state: IngredientState;
		amount: Amount;
	}[];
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
		const list = await this.shoppingList.execute(actor, householdId);

		if (!receipt || !list) {
			return null;
		}

		const isRecent = isRecentPurchase(receipt.boughtOn, today(actor.timeZone));
		const items = isRecent ? list : [];

		return {
			...receipt,
			lines: receipt.lines.map((line) => {
				const { productId, name, isFood } = line;
				const [namesake] = itemsBoughtAs(items, { ingredientId: productId, name });
				const itemId = (items.find(({ id: listedId }) => listedId === line.itemId) ?? namesake)?.id ?? null;

				return { ...line, itemId, isStocked: isRecent && (isFood || itemId !== null || productId !== null) };
			}),
			basket: items.flatMap(({ id: itemId, ingredientId, name, category, state, taken }) =>
				taken ? { id: itemId, name: plainName(name), productId: ingredientId, category, state, amount: taken } : [],
			),
		};
	}
}
