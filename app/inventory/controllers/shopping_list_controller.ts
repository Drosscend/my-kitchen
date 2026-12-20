import { inject } from '@adonisjs/core';
import CatalogTransformer from '#app/inventory/transformers/catalog_transformer';
import CommonProductTransformer from '#app/inventory/transformers/common_product_transformer';
import PantryProductTransformer from '#app/inventory/transformers/pantry_product_transformer';
import ShoppingItemTransformer from '#app/inventory/transformers/shopping_item_transformer';
import { catalogOptions } from '#inventory/domain/catalog';
import { COMMON_PRODUCTS } from '#inventory/domain/common_products';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class ShoppingListController {
	constructor(
		private readonly shoppingList: ShoppingListQuery,
		private readonly pantryProducts: PantryProductsQuery,
	) {}

	async render({ householdId, inertia }: HttpContext) {
		const items = await this.shoppingList.execute(householdId);
		const pantry = await this.pantryProducts.execute(householdId);

		return inertia.render('shopping/index', {
			items: ShoppingItemTransformer.transform(items),
			pantry: PantryProductTransformer.transform(pantry),
			commonProducts: inertia.once(() => CommonProductTransformer.transform(COMMON_PRODUCTS)),
			catalog: CatalogTransformer.transform(catalogOptions()),
		});
	}
}
