import { inject } from '@adonisjs/core';
import { jsonArrayFrom } from 'kysely/helpers/postgres';
import { productMatcher } from '#inventory/domain/product_match';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import { listedItem, matchPantry } from '#recipes/domain/recipe_pantry';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

export interface PlannedRecipeView {
	id: string;
	title: string;
	/**
	 * The items of the shopping list it needs, in the basket or not.
	 */
	itemIds: string[];
	toBuyCount: number;
}

@inject()
export class PlannedRecipesQuery {
	constructor(
		private readonly pantryProducts: PantryProductsQuery,
		private readonly shoppingList: ShoppingListQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<PlannedRecipeView[] | null> {
		const products = await this.pantryProducts.execute(actor, householdId);
		const items = await this.shoppingList.execute(actor, householdId);

		if (!products || !items) {
			return null;
		}

		const recipes = await this.transactions
			.currentDatabase()
			.selectFrom('recipes')
			.select((eb) => [
				'id',
				'title',
				jsonArrayFrom(
					eb
						.selectFrom('recipe_ingredients')
						.select(['ref', 'name', 'amount', 'unit', 'ingredient_id as ingredientId'])
						.whereRef('recipe_ingredients.recipe_id', '=', 'recipes.id')
						.orderBy('position'),
				).as('ingredients'),
			])
			.where('household_id', '=', householdId.toString())
			.where('planned_at', 'is not', null)
			.orderBy('planned_at')
			.orderBy('id')
			.execute();

		const matcher = productMatcher(products);
		const needed = items.filter(({ isNeeded }) => isNeeded);

		return recipes.map(({ id, title, ingredients }) => {
			const own = new Set(matchPantry(ingredients, matcher).flatMap((match) => listedItem(needed, match) ?? []));

			return {
				id,
				title,
				itemIds: [...own].map((item) => item.id),
				toBuyCount: [...own].filter(({ taken }) => !taken).length,
			};
		});
	}
}
