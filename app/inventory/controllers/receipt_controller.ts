import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import CatalogTransformer from '#app/inventory/transformers/catalog_transformer';
import PantryProductTransformer from '#app/inventory/transformers/pantry_product_transformer';
import ReceiptTransformer from '#app/inventory/transformers/receipt_transformer';
import SpendingSettingsTransformer from '#app/inventory/transformers/spending_settings_transformer';
import { catalogOptions } from '#inventory/domain/catalog';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ReceiptsToCheckQuery } from '#inventory/queries/receipts_to_check_query';
import { SpendingSettingsQuery } from '#inventory/queries/spending_settings_query';

@inject()
export default class ReceiptController {
	constructor(
		private readonly receiptsToCheck: ReceiptsToCheckQuery,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly spendingSettings: SpendingSettingsQuery,
	) {}

	async render({ auth, householdId, inertia, params }: HttpContext) {
		const user = auth.getUserOrFail();
		const receipts = await this.receiptsToCheck.execute(user, householdId);
		const pantry = await this.pantryProducts.execute(user, householdId);
		const settings = await this.spendingSettings.execute(user, householdId);
		const receipt = receipts?.find(({ id }) => id === params.id);

		if (!receipt || !pantry || !settings) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('purchases/receipt', {
			receipt: ReceiptTransformer.transform(receipt),
			pantry: PantryProductTransformer.transform(pantry),
			settings: SpendingSettingsTransformer.transform(settings),
			catalog: CatalogTransformer.transform(catalogOptions()),
		});
	}
}
