import { inject } from '@adonisjs/core';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { AddIngredientBatch } from '#inventory/actions/add_ingredient_batch';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { Amount } from '#inventory/domain/amount';
import type { ExpiryKind, IngredientCategory, IngredientState } from '#inventory/domain/catalog';
import type { ShoppingItem } from '#inventory/domain/shopping_item';

export interface Purchase {
	ingredientId: string | null;
	name: string;
	category: IngredientCategory;
	state: IngredientState;
	amount: Amount;
	expiresOn: string | null;
	expiryKind?: ExpiryKind;
}

@inject()
export class PurchaseWriter {
	constructor(
		private readonly addIngredient: AddIngredient,
		private readonly addIngredientBatch: AddIngredientBatch,
		private readonly shoppingItems: ShoppingItemRepository,
	) {}

	/**
	 * In the basket, an item waits for its purchase to be put away: the stock coming in does not count it down.
	 */
	async putInBasket(householdId: HouseholdIdentifier, items: ShoppingItem[], taken: Amount) {
		for (const item of await this.#stillListed(householdId, items)) {
			await this.shoppingItems.update(item.with({ taken }));
		}
	}

	async takeOffList(householdId: HouseholdIdentifier, items: ShoppingItem[], bought: Amount, isStillLow: boolean) {
		for (const item of await this.#stillListed(householdId, items)) {
			const left = item.afterPurchase(bought, isStillLow);
			await (left ? this.shoppingItems.update(left) : this.shoppingItems.delete(householdId, [item.id]));
		}
	}

	/**
	 * A purchase that cannot be counted with its ingredient, three onions beside 500 g, becomes another ingredient.
	 */
	async store(
		actor: User,
		householdId: HouseholdIdentifier,
		{ ingredientId, name, category, state, amount, expiresOn, expiryKind }: Purchase,
	) {
		const batch = { householdId: householdId.toString(), ...amount, expiresOn, expiryKind };

		const restocked = ingredientId
			? await this.addIngredientBatch.execute(actor, { ...batch, id: ingredientId })
			: null;

		const result =
			restocked && (restocked.ok || restocked.error.type !== 'incompatible_unit')
				? restocked
				: await this.addIngredient.execute(actor, { ...batch, name, category, state });

		if (!result.ok) {
			throw new Error(`Cannot store the validated purchase of ${name}: ${result.error.type}`);
		}

		return result.value;
	}

	/**
	 * Each purchase changes the list: it may link an item to its ingredient, or count down one that another line buys too.
	 */
	async #stillListed(householdId: HouseholdIdentifier, items: ShoppingItem[]) {
		if (items.length === 0) {
			return [];
		}

		const ids = new Set(items.map(({ id }) => id));
		const listed = await this.shoppingItems.listForHousehold(householdId);

		return listed.filter(({ id }) => ids.has(id));
	}
}
