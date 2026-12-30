import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import CatalogTransformer from '#app/inventory/transformers/catalog_transformer';
import PantryProductTransformer from '#app/inventory/transformers/pantry_product_transformer';
import RecipePantryTransformer from '#app/recipes/transformers/recipe_pantry_transformer';
import RecipeTransformer from '#app/recipes/transformers/recipe_transformer';
import { catalogOptions } from '#inventory/domain/catalog';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { RecipePantryQuery } from '#recipes/queries/recipe_pantry_query';
import { RecipeQuery } from '#recipes/queries/recipe_query';

@inject()
export default class RecipeController {
	constructor(
		private readonly recipeQuery: RecipeQuery,
		private readonly recipePantry: RecipePantryQuery,
		private readonly pantryProducts: PantryProductsQuery,
	) {}

	async render({ inertia, params, auth, householdId }: HttpContext) {
		const user = auth.getUserOrFail();
		const recipe = await this.recipeQuery.execute(user, householdId, params.id);
		const ingredients = recipe && (await this.recipePantry.execute(user, householdId, recipe.ingredients));
		const products = await this.pantryProducts.execute(user, householdId);

		if (!recipe || !ingredients || !products) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('recipes/show', {
			recipe: RecipeTransformer.transform(recipe),
			isPlanned: recipe.isPlanned,
			pantryIngredients: RecipePantryTransformer.transform(ingredients),
			products: PantryProductTransformer.transform(products),
			catalog: CatalogTransformer.transform(catalogOptions()),
		});
	}
}
