import { inject } from '@adonisjs/core';
import { findProduct } from '#inventory/domain/pantry_product';
import { ShoppingItem, type RestockReason } from '#inventory/domain/shopping_item';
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

	async save(
		actor: User,
		before: Ingredient,
		after: Ingredient,
		reason: RestockReason = 'correction',
	): Promise<StockChange> {
		return this.transactions.run(async () => {
			await this.ingredients.update(after);
			await this.#linkItem(after);
			const listed = after.ranOutSince(before) ? await this.#list(after) : null;
			await this.#updateItem(before, after, reason);
			await StockChanged.dispatch(actor, after.householdId);

			return { ingredient: after, listed };
		});
	}

	/**
	 * Without a stock before, the ingredient is new.
	 */
	async savePurchase(actor: User, before: Ingredient | null, after: Ingredient) {
		await this.transactions.run(async () => {
			await (before ? this.ingredients.update(after) : this.ingredients.insert(after));
			await this.#linkItem(after);
			await this.#updateItem(before, after, 'purchase');
			await StockChanged.dispatch(actor, after.householdId);
		});
	}

	/**
	 * A product has one line on the list: the item written by hand under its name becomes its own, or gives way to the one
	 * it already has.
	 */
	async #linkItem(ingredient: Ingredient) {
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

	async #updateItem(before: Ingredient | null, ingredient: Ingredient, reason: RestockReason) {
		const change = before ? ingredient.changeSince(before) : ingredient.quantity;

		if (change === 0) {
			return;
		}

		const items = await this.shoppingItems.listForHousehold(ingredient.householdId);
		const item = items.find(({ ingredientId }) => ingredientId === ingredient.id);

		if (!item) {
			return;
		}

		const left = change > 0 ? item.afterRestock(ingredient, change, reason) : item.afterUse(ingredient);

		await (left ? this.shoppingItems.update(left) : this.shoppingItems.delete(ingredient.householdId, [item.id]));
	}

	async #list(ingredient: Ingredient) {
		const items = await this.shoppingItems.listForHousehold(ingredient.householdId);
		const twin = findProduct(items, ingredient.name, ingredient.state);

		if (twin) {
			const asked = twin.ranOut();
			await this.shoppingItems.update(asked);

			return twin.isDeclined ? asked : null;
		}

		const item = ShoppingItem.forProduct(ingredient.householdId, ingredient, 'pantry');
		const onList = await this.shoppingItems.insertUnlessListed(item);

		return onList.id === item.id ? item : null;
	}
}
