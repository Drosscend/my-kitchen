import { inject } from '@adonisjs/core';
import { today } from '#core/dates';
import { parseAmount } from '#inventory/domain/amount';
import { parseCategory } from '#inventory/domain/catalog';
import { priceBook, type PriceBook } from '#inventory/domain/price';
import { parseShop } from '#inventory/domain/shop';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

/**
 * What the receipts of the household tell of its prices: an empty book once it follows none.
 */
@inject()
export class PriceBookQuery {
	constructor(
		private readonly inventorySettings: InventorySettingsQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<PriceBook | null> {
		const settings = await this.inventorySettings.execute(actor, householdId);

		if (!settings) {
			return null;
		}

		if (!settings.tracksPrices) {
			return priceBook([], settings.currency, today(actor.timeZone));
		}

		const records = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_trip_items')
			.innerJoin('shopping_trips', 'shopping_trips.id', 'shopping_trip_items.trip_id')
			.select([
				'shopping_trips.id as tripId',
				'shopping_trips.bought_on as boughtOn',
				'shopping_trips.shop',
				'shopping_trips.town',
				'shopping_trip_items.ingredient_id as ingredientId',
				'shopping_trip_items.name',
				'shopping_trip_items.category',
				'shopping_trip_items.price',
				'shopping_trip_items.quantity',
				'shopping_trip_items.unit',
				'shopping_trip_items.container',
				'shopping_trip_items.size',
			])
			.where('shopping_trips.household_id', '=', householdId.toString())
			.where('shopping_trip_items.price', '>', 0)
			.$narrowType<{ price: number }>()
			.where('shopping_trip_items.quantity', '>', 0)
			.orderBy('shopping_trips.bought_on', 'desc')
			.orderBy('shopping_trips.created_at', 'desc')
			.orderBy('shopping_trip_items.id')
			.execute();

		return priceBook(
			records.flatMap(({ quantity, unit, container, size, category, shop, town, ...record }) => {
				const amount = parseAmount({ quantity, unit, container, size });

				return amount
					? [{ ...record, shop: parseShop({ shop, town }), category: parseCategory(category), amount }]
					: [];
			}),
			settings.currency,
			today(actor.timeZone),
		);
	}
}
