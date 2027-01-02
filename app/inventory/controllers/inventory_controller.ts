import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import CatalogTransformer from '#app/inventory/transformers/catalog_transformer';
import CommonProductTransformer from '#app/inventory/transformers/common_product_transformer';
import IngredientTransformer from '#app/inventory/transformers/ingredient_transformer';
import { catalogOptions } from '#inventory/domain/catalog';
import { commonProducts } from '#inventory/domain/product_dictionary';
import { InventoryQuery } from '#inventory/queries/inventory_query';
import { PriceBookQuery } from '#inventory/queries/price_book_query';

@inject()
export default class InventoryController {
	constructor(
		private readonly inventory: InventoryQuery,
		private readonly priceBook: PriceBookQuery,
	) {}

	async render({ auth, householdId, inertia, response, session }: HttpContext) {
		const user = auth.getUserOrFail();

		if (!user.isWelcomed) {
			session.reflash();

			return response.redirect().toRoute('welcome.show');
		}

		const ingredients = await this.inventory.execute(user, { householdId: householdId.toString() });

		const prices = await this.priceBook.execute(user, householdId);

		if (!ingredients || !prices) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('inventory/index', {
			ingredients: IngredientTransformer.transform(
				ingredients.map((ingredient) => ({ ...ingredient, price: prices.priceOf(ingredient) })),
			),
			catalog: CatalogTransformer.transform(catalogOptions()),
			commonProducts: inertia.once(() => CommonProductTransformer.transform(commonProducts(user.locale)), {
				key: `commonProducts.${user.locale}`,
			}),
		});
	}
}
