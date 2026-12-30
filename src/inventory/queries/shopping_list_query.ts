import { inject } from '@adonisjs/core';
import { roundQuantity } from '#core/quantity';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { AISLE_VALUES, aisleOf, type Aisle } from '#inventory/domain/aisle';
import { parseCatalogValues, parseContainer, parseUnit } from '#inventory/domain/catalog';
import { isHouseholdProduct } from '#inventory/domain/common_products';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { Amount } from '#inventory/domain/amount';
import type { IngredientCategory, IngredientState } from '#inventory/domain/catalog';

export interface ShoppingItemView extends Amount {
	id: string;
	ingredientId: string | null;
	name: string;
	category: IngredientCategory;
	state: IngredientState;
	aisle: Aisle;
	isInBasket: boolean;
	isHousehold: boolean;
	stock: Pick<Amount, 'quantity' | 'unit'> | null;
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
				'shopping_items.in_basket',
				eb.fn.coalesce('ingredients.name', 'shopping_items.name').as('name'),
				'shopping_items.unit',
				'shopping_items.container',
				'shopping_items.size',
				'ingredients.unit as stock_unit',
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
				const stockUnit = record.stock_unit === null ? null : parseUnit(record.stock_unit);

				return {
					id: record.id,
					ingredientId: record.ingredient_id,
					name: record.name,
					quantity: record.quantity,
					unit,
					container: parseContainer(record.container),
					size: record.size,
					category,
					state,
					aisle,
					isInBasket: record.in_basket,
					isHousehold: record.ingredient_id === null && isHouseholdProduct(record.name),
					stock: record.stock && stockUnit ? { quantity: roundQuantity(record.stock), unit: stockUnit } : null,
				};
			})
			.sort((a, b) => AISLE_VALUES.indexOf(a.aisle) - AISLE_VALUES.indexOf(b.aisle));
	}
}
