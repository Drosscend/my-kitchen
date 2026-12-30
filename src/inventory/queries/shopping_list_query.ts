import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { AISLE_VALUES, aisleOf, type Aisle } from '#inventory/domain/aisle';
import { parseAmount, parseNeededAmount, parseTakenAmount, type Amount } from '#inventory/domain/amount';
import { parseCatalogValues, parseCategory, parseUnit } from '#inventory/domain/catalog';
import { findCommonProduct, isHouseholdProduct } from '#inventory/domain/common_products';
import { batchAmount, parsePack, usualAmount } from '#inventory/domain/ingredient';
import { amountToBuy } from '#inventory/domain/shopping_item';
import { sortedByPlace } from '#inventory/domain/shopping_place';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { Locale } from '#core/domain/locale';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { IngredientCategory, IngredientState } from '#inventory/domain/catalog';

export interface ShoppingItemView {
	id: string;
	ingredientId: string | null;
	name: string;
	category: IngredientCategory;
	state: IngredientState;
	aisle: Aisle;
	wanted: Amount | null;
	taken: Amount | null;
	/**
	 * Where the choice of a quantity starts, never what to buy.
	 */
	usualAmount: Amount;
	isHousehold: boolean;
	/**
	 * A planned recipe lacks it.
	 */
	isNeeded: boolean;
	stock: Amount[];
}

function commonAmount(name: string, locale: Locale): Amount {
	const { quantity = 1, unit = 'piece', container = null, size = null } = findCommonProduct(name, locale) ?? {};

	return { quantity, unit, container, size };
}

@inject()
export class ShoppingListQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<ShoppingItemView[] | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const records = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_items')
			.leftJoin('ingredients', 'ingredients.id', 'shopping_items.ingredient_id')
			.select((eb) => [
				'shopping_items.id',
				'shopping_items.ingredient_id',
				'shopping_items.quantity',
				'shopping_items.taken_quantity',
				'shopping_items.taken_unit',
				'shopping_items.taken_container',
				'shopping_items.taken_size',
				'shopping_items.is_needed',
				'shopping_items.is_answered',
				'shopping_items.needed_quantity',
				'shopping_items.needed_unit',
				'shopping_items.needed_container',
				'ingredients.last_batch_container',
				'ingredients.last_batch_size',
				'ingredients.last_batch_size_unit',
				eb.fn.coalesce('ingredients.name', 'shopping_items.name').as('name'),
				'shopping_items.unit',
				'shopping_items.container',
				'shopping_items.size',
				'ingredients.unit as stock_unit',
				eb.fn.coalesce('ingredients.category', 'shopping_items.category').as('category'),
				eb.fn.coalesce('ingredients.state', 'shopping_items.state').as('state'),
			])
			.where('shopping_items.household_id', '=', householdId.toString())
			.where((eb) =>
				eb.or([
					eb('shopping_items.is_answered', '=', false),
					eb('shopping_items.is_asked', '=', true),
					eb('shopping_items.taken_quantity', 'is not', null),
				]),
			)
			.orderBy('shopping_items.created_at')
			.orderBy('shopping_items.id')
			.execute();

		const batches = await this.transactions
			.currentDatabase()
			.selectFrom('ingredient_batches')
			.innerJoin('shopping_items', 'shopping_items.ingredient_id', 'ingredient_batches.ingredient_id')
			.select([
				'ingredient_batches.ingredient_id',
				'ingredient_batches.quantity',
				'ingredient_batches.container',
				'ingredient_batches.size',
				'ingredient_batches.size_unit',
			])
			.where('shopping_items.household_id', '=', householdId.toString())
			.orderBy('ingredient_batches.created_at')
			.execute();

		const places = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_places')
			.select(['aisle', 'product_key', 'category'])
			.where('household_id', '=', householdId.toString())
			.orderBy('position')
			.execute();

		const batchesByIngredient = Map.groupBy(batches, (batch) => batch.ingredient_id);

		const items = records.map((record) => {
			const { category, state } = parseCatalogValues(record);
			const aisle = aisleOf(category, state);
			const stockUnit = record.stock_unit === null ? null : parseUnit(record.stock_unit);

			const lastPack = parsePack({
				container: record.last_batch_container,
				size: record.last_batch_size,
				size_unit: record.last_batch_size_unit,
			});

			return {
				id: record.id,
				ingredientId: record.ingredient_id,
				name: record.name,
				category,
				state,
				aisle,
				wanted: amountToBuy(
					parseAmount(record),
					record.is_needed ? { amount: parseNeededAmount(record), isAnswered: record.is_answered } : null,
				),
				taken: parseTakenAmount(record),
				usualAmount: stockUnit ? usualAmount(stockUnit, lastPack) : commonAmount(record.name, actor.locale),
				isNeeded: record.is_needed,
				isHousehold: record.ingredient_id === null && isHouseholdProduct(record.name),
				stock: stockUnit
					? (batchesByIngredient.get(record.ingredient_id ?? '') ?? []).map((batch) =>
							batchAmount({ quantity: batch.quantity, ...parsePack(batch) }, stockUnit),
						)
					: [],
			};
		});

		return AISLE_VALUES.flatMap((aisle) =>
			sortedByPlace(
				items.filter((item) => item.aisle === aisle),
				places
					.filter((place) => place.aisle === aisle)
					.map((place) => ({ productKey: place.product_key, category: parseCategory(place.category) })),
			),
		);
	}
}
