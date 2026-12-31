import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import CatalogTransformer from '#app/inventory/transformers/catalog_transformer';
import PantryProductTransformer from '#app/inventory/transformers/pantry_product_transformer';
import ReceiptTransformer from '#app/inventory/transformers/receipt_transformer';
import { catalogOptions } from '#inventory/domain/catalog';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ReceiptQuery } from '#inventory/queries/receipt_query';
import { SuggestedShopsQuery } from '#inventory/queries/suggested_shops_query';

@inject()
export default class ReceiptController {
	constructor(
		private readonly receipt: ReceiptQuery,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly suggestedShops: SuggestedShopsQuery,
	) {}

	async render({ auth, householdId, inertia, params }: HttpContext) {
		const user = auth.getUserOrFail();
		const receipt = await this.receipt.execute(user, householdId, params.id);
		const pantry = await this.pantryProducts.execute(user, householdId);

		const shops = await this.suggestedShops.execute(user, householdId);

		if (!receipt || !pantry || !shops) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('purchases/receipt', {
			receipt: ReceiptTransformer.transform(receipt),
			pantry: PantryProductTransformer.transform(pantry),
			shops,
			catalog: CatalogTransformer.transform(catalogOptions()),
		});
	}
}
