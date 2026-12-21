import { inject } from '@adonisjs/core';
import CatalogTransformer from '#app/inventory/transformers/catalog_transformer';
import CommonProductTransformer from '#app/inventory/transformers/common_product_transformer';
import IngredientTransformer from '#app/inventory/transformers/ingredient_transformer';
import { catalogOptions } from '#inventory/domain/catalog';
import { COMMON_PRODUCTS } from '#inventory/domain/common_products';
import { InventoryQuery } from '#inventory/queries/inventory_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class InventoryController {
	constructor(private readonly inventory: InventoryQuery) {}

	/**
	 * The browser writes the `pantry-welcome` cookie, in plain text, once the
	 * welcome dialog is closed.
	 */
	async render({ auth, householdId, inertia, request, response }: HttpContext) {
		const ingredients = await this.inventory.execute(auth.getUserOrFail(), { householdId: householdId.toString() });

		if (!ingredients) {
			response.status(404);

			return inertia.render('errors/not_found', {});
		}

		return inertia.render('inventory/index', {
			ingredients: IngredientTransformer.transform(ingredients),
			catalog: CatalogTransformer.transform(catalogOptions()),
			commonProducts: inertia.once(() => CommonProductTransformer.transform(COMMON_PRODUCTS)),
			showWelcome: ingredients.length === 0 && !request.plainCookie('pantry-welcome', { encoded: false }),
		});
	}
}
