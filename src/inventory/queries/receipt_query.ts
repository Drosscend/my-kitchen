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
import type { ProductChoice, ReceiptLine } from '#inventory/domain/receipt';

export interface ReceiptView extends ReceiptToCheck {
	lines: (Omit<ReceiptLine, 'choices'> & {
		/**
		 * What a member most likely puts in the pantry: the food, what the list wanted and what the pantry already knows.
		 */
		isStocked: boolean;
		/**
		 * The products a member picks from, the basket first, then the list. Empty when the line needs no choice.
		 */
		choices: (ProductChoice & { itemId: string | null })[];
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

const MAX_CHOICES = 3;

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

		const rankOf = (item?: (typeof items)[number]) => Number(Boolean(item)) + Number(Boolean(item?.taken));

		return {
			...receipt,
			lines: receipt.lines.map((line) => {
				const { productId, name, isFood } = line;
				const [namesake] = itemsBoughtAs(items, { ingredientId: productId, name });
				const itemId = (namesake ?? items.find(({ id: listedId }) => listedId === line.itemId))?.id ?? null;

				const choices = (line.choices ?? [])
					.map((choice) => ({
						choice,
						item: itemsBoughtAs(items, { ingredientId: choice.productId, name: choice.name }).at(0),
					}))
					.toSorted((a, b) => rankOf(b.item) - rankOf(a.item))
					.slice(0, MAX_CHOICES)
					.map(({ choice, item }) => ({ ...choice, itemId: item?.id ?? null }));

				return { ...line, choices, itemId, isStocked: isRecent && (isFood || itemId !== null || productId !== null) };
			}),
			basket: items.flatMap(({ id: itemId, ingredientId, name, category, state, taken }) =>
				taken ? { id: itemId, name: plainName(name), productId: ingredientId, category, state, amount: taken } : [],
			),
		};
	}
}
