import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import CatalogTransformer from '#app/inventory/transformers/catalog_transformer';
import CommonProductTransformer from '#app/inventory/transformers/common_product_transformer';
import InventorySettingsTransformer from '#app/inventory/transformers/inventory_settings_transformer';
import PantryProductTransformer from '#app/inventory/transformers/pantry_product_transformer';
import ReceiptToCheckTransformer from '#app/inventory/transformers/receipt_to_check_transformer';
import ShoppingItemTransformer from '#app/inventory/transformers/shopping_item_transformer';
import ShoppingPricesTransformer from '#app/inventory/transformers/shopping_prices_transformer';
import PlannedRecipeTransformer from '#app/recipes/transformers/planned_recipe_transformer';
import { catalogOptions } from '#inventory/domain/catalog';
import { COMMON_PRODUCTS } from '#inventory/domain/common_products';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ReceiptsToCheckQuery } from '#inventory/queries/receipts_to_check_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import { ShoppingPricesQuery } from '#inventory/queries/shopping_prices_query';
import { SuggestedShopsQuery } from '#inventory/queries/suggested_shops_query';
import { ReceiptReader } from '#inventory/services/receipt_reader';
import { PlannedRecipesQuery } from '#recipes/queries/planned_recipes_query';

@inject()
export default class ShoppingListController {
	constructor(
		private readonly shoppingList: ShoppingListQuery,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly plannedRecipes: PlannedRecipesQuery,
		private readonly inventorySettings: InventorySettingsQuery,
		private readonly receiptsToCheck: ReceiptsToCheckQuery,
		private readonly suggestedShops: SuggestedShopsQuery,
		private readonly shoppingPrices: ShoppingPricesQuery,
	) {}

	async render({ auth, householdId, inertia }: HttpContext) {
		const user = auth.getUserOrFail();
		const items = await this.shoppingList.execute(user, householdId);
		const pantry = await this.pantryProducts.execute(user, householdId);
		const recipes = await this.plannedRecipes.execute(user, householdId);

		if (!items || !pantry || !recipes) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		const settings = await this.inventorySettings.execute(user, householdId);
		const shops = await this.suggestedShops.execute(user, householdId);

		if (!settings || !shops) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		const receipts = await this.receiptsToCheck.execute(user, householdId);
		const prices = await this.shoppingPrices.execute(user, householdId);

		if (!receipts || !prices) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('shopping/index', {
			items: ShoppingItemTransformer.transform(items),
			plannedRecipes: PlannedRecipeTransformer.transform(recipes),
			pantry: PantryProductTransformer.transform(pantry),
			settings: InventorySettingsTransformer.transform(settings),
			canScan: ReceiptReader.isConfigured(),
			receipts: ReceiptToCheckTransformer.transform(receipts),
			prices: ShoppingPricesTransformer.transform(prices),
			shops,
			commonProducts: inertia.once(() => CommonProductTransformer.transform(COMMON_PRODUCTS[user.locale]), {
				key: `commonProducts.${user.locale}`,
			}),
			catalog: CatalogTransformer.transform(catalogOptions()),
		});
	}
}
