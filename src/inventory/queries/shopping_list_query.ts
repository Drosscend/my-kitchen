import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { AISLE_VALUES, AISLES, aisleOf, type Aisle } from '#inventory/domain/aisle';
import { parseCatalogValues } from '#inventory/domain/catalog';
import { isHouseholdProduct } from '#inventory/domain/common_products';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { IngredientCategory, IngredientState, IngredientUnit } from '#inventory/domain/catalog';

export interface ShoppingItemView {
	id: string;
	ingredientId: string | null;
	name: string;
	quantity: number;
	unit: IngredientUnit;
	category: IngredientCategory;
	state: IngredientState;
	aisle: Aisle;
	aisleLabel: string;
	isInBasket: boolean;
	isHousehold: boolean;
	/**
	 * What the pantry still holds of a linked item, in its unit.
	 */
	stock: number | null;
}

/**
 * The shopping list of one household, basket included, aisle after aisle. Null for
 * a stranger.
 */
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
				'shopping_items.in_basket',
				eb.fn.coalesce('ingredients.name', 'shopping_items.name').as('name'),
				eb.fn.coalesce('ingredients.unit', 'shopping_items.unit').as('unit'),
				eb.fn.coalesce('ingredients.category', 'shopping_items.category').as('category'),
				eb.fn.coalesce('ingredients.state', 'shopping_items.state').as('state'),
				eb
					.selectFrom('ingredient_batches')
					.select((batches) => batches.fn.sum<number>('ingredient_batches.quantity').as('stock'))
					.whereRef('ingredient_batches.ingredient_id', '=', 'shopping_items.ingredient_id')
					.as('stock'),
			])
			.where('shopping_items.household_id', '=', householdId.toString())
			.orderBy('shopping_items.created_at')
			.orderBy('shopping_items.id')
			.execute();

		return records
			.map((record) => {
				const { unit, category, state } = parseCatalogValues(record);
				const aisle = aisleOf(category, state);

				return {
					id: record.id,
					ingredientId: record.ingredient_id,
					name: record.name,
					quantity: record.quantity,
					unit,
					category,
					state,
					aisle,
					aisleLabel: AISLES[aisle].label,
					isInBasket: record.in_basket,
					isHousehold: record.ingredient_id === null && isHouseholdProduct(record.name),
					stock: record.stock,
				};
			})
			.sort((a, b) => AISLE_VALUES.indexOf(a.aisle) - AISLE_VALUES.indexOf(b.aisle));
	}
}
