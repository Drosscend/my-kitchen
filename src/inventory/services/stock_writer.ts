import { inject } from '@adonisjs/core';
import { findProduct } from '#inventory/domain/pantry_product';
import { ShoppingItem } from '#inventory/domain/shopping_item';
import { StockChanged } from '#inventory/events/stock_changed';
import { IngredientRepository } from '#inventory/repositories/ingredient_repository';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { Ingredient } from '#inventory/domain/ingredient';

export interface StockChange {
	ingredient: Ingredient;
	listed: ShoppingItem | null;
}

@inject()
export class StockWriter {
	constructor(
		private readonly ingredients: IngredientRepository,
		private readonly shoppingItems: ShoppingItemRepository,
		private readonly transactions: TransactionManager,
	) {}

	async save(actor: User, before: Ingredient, after: Ingredient): Promise<StockChange> {
		return this.transactions.run(async () => {
			await this.ingredients.update(after);
			await this.linkItem(after);
			const listed = after.ranOutSince(before) ? await this.#list(after) : null;
			await StockChanged.dispatch(actor, after.householdId);

			return { ingredient: after, listed };
		});
	}

	/**
	 * A product has one line on the list: the item written by hand under its name becomes its own, or gives way to the one
	 * it already has.
	 */
	async linkItem(ingredient: Ingredient) {
		const items = await this.shoppingItems.listForHousehold(ingredient.householdId);

		const written = findProduct(
			items.filter(({ ingredientId }) => ingredientId === null),
			ingredient.name,
			ingredient.state,
		);

		if (!written) {
			return;
		}

		const own = items.find(({ ingredientId }) => ingredientId === ingredient.id);

		if (own) {
			await this.shoppingItems.delete(ingredient.householdId, [written.id]);
			await this.shoppingItems.update(own.backToList(written.askedAmount));
		} else {
			await this.shoppingItems.update(written.linkedTo(ingredient));
		}
	}

	async #list(ingredient: Ingredient) {
		const items = await this.shoppingItems.listForHousehold(ingredient.householdId);
		const twin = findProduct(items, ingredient.name, ingredient.state);

		if (twin) {
			const asked = twin.ranOut();
			await this.shoppingItems.update(asked);

			return twin.isDeclined ? asked : null;
		}

		const item = ShoppingItem.forProduct(ingredient.householdId, ingredient);
		const onList = await this.shoppingItems.insertUnlessListed(item);

		return onList.id === item.id ? item : null;
	}
}
