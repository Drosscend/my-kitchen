import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { normalizeText, productKey } from '#core/text';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { parseAmount, type Amount } from '#inventory/domain/amount';
import { parseCategory, type IngredientCategory } from '#inventory/domain/catalog';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

export interface PurchasedProductView {
	name: string;
	category: IngredientCategory;
	purchases: { tripId: string; boughtOn: string; shop: string | null; amount: Amount | null; price: number | null }[];
}

const MAX_PRODUCTS = 20;

/**
 * When a product was bought. Its purchases go together whatever the way its name was written.
 */
@inject()
export class PurchaseSearchQuery {
	static readonly validator = vine.create({ search: vine.string().trim().maxLength(100).optional() });

	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		householdId: HouseholdIdentifier,
		input: InferInput<typeof PurchaseSearchQuery.validator>,
	): Promise<PurchasedProductView[] | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const { search } = await PurchaseSearchQuery.validator.validate(input);
		const asked = normalizeText(search ?? '');

		if (!asked) {
			return [];
		}

		const records = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_trip_items')
			.innerJoin('shopping_trips', 'shopping_trips.id', 'shopping_trip_items.trip_id')
			.select([
				'shopping_trips.id as trip_id',
				'shopping_trips.bought_on',
				'shopping_trips.shop',
				'shopping_trip_items.name',
				'shopping_trip_items.category',
				'shopping_trip_items.quantity',
				'shopping_trip_items.unit',
				'shopping_trip_items.container',
				'shopping_trip_items.size',
				'shopping_trip_items.price',
			])
			.where('shopping_trips.household_id', '=', householdId.toString())
			.orderBy('shopping_trips.bought_on', 'desc')
			.orderBy('shopping_trips.created_at', 'desc')
			.orderBy('shopping_trip_items.id')
			.execute();

		const found = records.filter(({ name }) => normalizeText(name).includes(asked));
		const products = Map.groupBy(found, ({ name }) => productKey(name));

		return [...products.values()].slice(0, MAX_PRODUCTS).map((purchases) => ({
			name: purchases[0].name,
			category: parseCategory(purchases[0].category),
			purchases: purchases.map((record) => ({
				tripId: record.trip_id,
				boughtOn: record.bought_on,
				shop: record.shop,
				amount: parseAmount(record),
				price: record.price,
			})),
		}));
	}
}
