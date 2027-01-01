import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { AISLE_VALUES, type Aisle } from '#inventory/domain/aisle';
import { parseAmount, parseNeededAmount, parseTakenAmount, type Amount } from '#inventory/domain/amount';
import { parseCatalogValues, parseUnit } from '#inventory/domain/catalog';
import { batchAmount, parsePack, shortageOf, usualAmount } from '#inventory/domain/ingredient';
import { ONE_PIECE, recognizeProduct } from '#inventory/domain/product_dictionary';
import { amountToBuy, parseAsker } from '#inventory/domain/shopping_item';
import { placesWith } from '#inventory/domain/shopping_place';
import { ShoppingPlaceRepository } from '#inventory/repositories/shopping_place_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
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

@inject()
export class ShoppingListQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly shoppingPlaces: ShoppingPlaceRepository,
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
				'shopping_items.asked_by',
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
				'ingredients.low_stock_threshold',
				eb.fn.coalesce('ingredients.category', 'shopping_items.category').as('category'),
				eb.fn.coalesce('ingredients.state', 'shopping_items.state').as('state'),
			])
			.where('shopping_items.household_id', '=', householdId.toString())
			.where((eb) =>
				eb.or([
					eb('shopping_items.is_answered', '=', false),
					eb('shopping_items.asked_by', 'is not', null),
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

		const batchesByIngredient = Map.groupBy(batches, (batch) => batch.ingredient_id);

		const items = records.map((record) => {
			const { category, state } = parseCatalogValues(record);
			const stockUnit = record.stock_unit === null ? null : parseUnit(record.stock_unit);
			const stock = batchesByIngredient.get(record.ingredient_id ?? '') ?? [];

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
				wanted: amountToBuy({
					wanted: parseAmount(record),
					askedBy: parseAsker(record.asked_by),
					need: record.is_needed ? { amount: parseNeededAmount(record), isAnswered: record.is_answered } : null,
					shortage:
						stockUnit &&
						shortageOf({
							quantity: stock.reduce((total, { quantity }) => total + quantity, 0),
							unit: stockUnit,
							lowStockThreshold: record.low_stock_threshold ?? 0,
							lastPack,
						}),
				}),
				taken: parseTakenAmount(record),
				usualAmount: stockUnit
					? usualAmount(stockUnit, lastPack)
					: (recognizeProduct(record.name, actor.locale)?.amount ?? ONE_PIECE),
				isNeeded: record.is_needed,
				isHousehold: record.ingredient_id === null && category === 'household',
				stock: stockUnit
					? stock.map((batch) => batchAmount({ quantity: batch.quantity, ...parsePack(batch) }, stockUnit))
					: [],
			};
		});

		const remembered = await this.shoppingPlaces.listForHousehold(householdId);
		const { places, placeOf } = placesWith(remembered, items);
		const itemsByPlace = Map.groupBy(items, (item) => placeOf.get(item));

		return AISLE_VALUES.flatMap((aisle) =>
			places
				.filter((place) => place.aisle === aisle)
				.flatMap((place) => (itemsByPlace.get(place) ?? []).map((item) => ({ ...item, aisle }))),
		);
	}
}
