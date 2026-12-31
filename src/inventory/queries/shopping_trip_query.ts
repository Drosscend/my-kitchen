import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { parseAmount, type Amount } from '#inventory/domain/amount';
import { parseCategory, type IngredientCategory } from '#inventory/domain/catalog';
import { parseShop, type Shop } from '#inventory/domain/shop';
import { PriceBookQuery } from '#inventory/queries/price_book_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { PriceRise } from '#inventory/domain/price';

export interface ShoppingTripView {
	id: string;
	boughtOn: string;
	shop: Shop | null;
	total: number | null;
	nonFoodTotal: number | null;
	storedCount: number;
	items: {
		id: string;
		name: string;
		ingredientId: string | null;
		category: IngredientCategory;
		amount: Amount | null;
		/**
		 * False for what nobody eats, such as detergent.
		 */
		isFood: boolean;
		/**
		 * Whether what is no food is kept in the pantry. Null for food, and for a product the pantry ran out of.
		 */
		storage: 'in_stock' | 'left_out' | null;
		price: number | null;
		/**
		 * Null unless it costs clearly more than the time before in the same shop.
		 */
		rise: PriceRise | null;
		/**
		 * False also once the household follows no price.
		 */
		hasPriceHistory: boolean;
	}[];
}

function storageOf(item: { is_food: boolean; ingredient_id: string | null; isInStock: boolean }) {
	if (item.is_food) {
		return null;
	}

	if (item.ingredient_id === null) {
		return 'left_out';
	}

	return item.isInStock ? 'in_stock' : null;
}

@inject()
export class ShoppingTripQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly priceBook: PriceBookQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier, id: string): Promise<ShoppingTripView | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const trip = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_trips')
			.select(['id', 'bought_on as boughtOn', 'shop', 'town', 'total', 'non_food_total as nonFoodTotal'])
			.where('household_id', '=', householdId.toString())
			.where('id', '=', id)
			.executeTakeFirst();

		if (!trip) {
			return null;
		}

		const items = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_trip_items')
			.select((eb) => [
				'id',
				'name',
				'ingredient_id',
				'category',
				'is_food',
				'price',
				'quantity',
				'unit',
				'container',
				'size',
				eb
					.exists(
						eb
							.selectFrom('ingredient_batches')
							.select('ingredient_batches.id')
							.whereRef('ingredient_batches.ingredient_id', '=', 'shopping_trip_items.ingredient_id'),
					)
					.$castTo<boolean>()
					.as('isInStock'),
			])
			.where('trip_id', '=', id)
			.orderBy('id')
			.execute();

		const book = await this.priceBook.execute(actor, householdId);

		const { shop, town, ...paid } = trip;

		return {
			...paid,
			shop: parseShop({ shop, town }),
			storedCount: items.filter((item) => item.is_food).length,
			items: items.map((item) => {
				const product = { id: item.ingredient_id, name: item.name };

				return {
					id: item.id,
					name: item.name,
					ingredientId: item.ingredient_id,
					category: parseCategory(item.category),
					amount: parseAmount(item),
					isFood: item.is_food,
					storage: storageOf(item),
					price: item.price,
					rise: book?.riseOf(product, id) ?? null,
					hasPriceHistory: Boolean(book?.priceOf(product)),
				};
			}),
		};
	}
}
