import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import PurchasedProductTransformer from '#app/inventory/transformers/purchased_product_transformer';
import ReceiptToCheckTransformer from '#app/inventory/transformers/receipt_to_check_transformer';
import { PurchasedProductsQuery } from '#inventory/queries/purchased_products_query';
import { ReceiptsToCheckQuery } from '#inventory/queries/receipts_to_check_query';

@inject()
export default class PurchasedProductsController {
	constructor(
		private readonly purchasedProducts: PurchasedProductsQuery,
		private readonly receiptsToCheck: ReceiptsToCheckQuery,
	) {}

	async render({ auth, householdId, inertia }: HttpContext) {
		const user = auth.getUserOrFail();
		const products = await this.purchasedProducts.execute(user, householdId);
		const receipts = await this.receiptsToCheck.execute(user, householdId);

		if (!products || !receipts) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('purchases/products', {
			products: PurchasedProductTransformer.transform(products),
			receipts: ReceiptToCheckTransformer.transform(receipts),
		});
	}
}
