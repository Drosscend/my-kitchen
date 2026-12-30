import { inject } from '@adonisjs/core';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { parseAmount, parseTakenAmount } from '#inventory/domain/amount';
import { parseCatalogValues } from '#inventory/domain/catalog';
import { ShoppingItem } from '#inventory/domain/shopping_item';
import { ShoppingItemIdentifier } from '#inventory/domain/shopping_item_identifier';
import { TransactionManager } from '#shared/services/transaction_manager';

function amountColumns({ wanted, taken }: ShoppingItem) {
	return {
		quantity: wanted?.quantity ?? null,
		unit: wanted?.unit ?? null,
		container: wanted?.container ?? null,
		size: wanted?.size ?? null,
		taken_quantity: taken?.quantity ?? null,
		taken_unit: taken?.unit ?? null,
		taken_container: taken?.container ?? null,
		taken_size: taken?.size ?? null,
	};
}

@inject()
export class ShoppingItemRepository {
	constructor(private readonly transactions: TransactionManager) {}

	/**
	 * A linked item reads the current name, category and state of its ingredient, and its own copy once the ingredient is gone.
	 */
	async listForHousehold(householdId: HouseholdIdentifier) {
		const records = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_items')
			.leftJoin('ingredients', 'ingredients.id', 'shopping_items.ingredient_id')
			.select(({ fn }) => [
				'shopping_items.id',
				'shopping_items.household_id',
				'shopping_items.ingredient_id',
				'shopping_items.quantity',
				'shopping_items.taken_quantity',
				'shopping_items.taken_unit',
				'shopping_items.taken_container',
				'shopping_items.taken_size',
				'shopping_items.created_at',
				fn.coalesce('ingredients.name', 'shopping_items.name').as('name'),
				'shopping_items.unit',
				'shopping_items.container',
				'shopping_items.size',
				fn.coalesce('ingredients.category', 'shopping_items.category').as('category'),
				fn.coalesce('ingredients.state', 'shopping_items.state').as('state'),
			])
			.where('shopping_items.household_id', '=', householdId.toString())
			.orderBy('shopping_items.created_at')
			.orderBy('shopping_items.id')
			.execute();

		return records.map((record) =>
			ShoppingItem.create({
				id: ShoppingItemIdentifier.fromString(record.id),
				householdId: HouseholdIdentifier.fromString(record.household_id),
				ingredientId: record.ingredient_id,
				name: record.name,
				...parseCatalogValues(record),
				wanted: parseAmount(record),
				taken: parseTakenAmount(record),
				createdAt: record.created_at,
			}),
		);
	}

	async findInHousehold(householdId: HouseholdIdentifier, id: string) {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('shopping_items')
			.leftJoin('ingredients', 'ingredients.id', 'shopping_items.ingredient_id')
			.select(({ fn }) => [
				'shopping_items.id',
				'shopping_items.ingredient_id',
				'shopping_items.quantity',
				'shopping_items.taken_quantity',
				'shopping_items.taken_unit',
				'shopping_items.taken_container',
				'shopping_items.taken_size',
				'shopping_items.created_at',
				fn.coalesce('ingredients.name', 'shopping_items.name').as('name'),
				'shopping_items.unit',
				'shopping_items.container',
				'shopping_items.size',
				fn.coalesce('ingredients.category', 'shopping_items.category').as('category'),
				fn.coalesce('ingredients.state', 'shopping_items.state').as('state'),
			])
			.where('shopping_items.household_id', '=', householdId.toString())
			.where('shopping_items.id', '=', id)
			.executeTakeFirst();

		return record
			? ShoppingItem.create({
					id: ShoppingItemIdentifier.fromString(record.id),
					householdId,
					ingredientId: record.ingredient_id,
					name: record.name,
					...parseCatalogValues(record),
					wanted: parseAmount(record),
					taken: parseTakenAmount(record),
					createdAt: record.created_at,
				})
			: null;
	}

	/**
	 * It returns the item the list holds, another one when the ingredient ran out in the meantime and listed itself.
	 */
	async insertUnlessListed(item: ShoppingItem) {
		const inserted = await this.transactions
			.currentDatabase()
			.insertInto('shopping_items')
			.values({
				id: item.id,
				household_id: item.householdId.toString(),
				ingredient_id: item.ingredientId,
				name: item.name,
				...amountColumns(item),
				category: item.category,
				state: item.state,
				created_at: item.createdAt,
			})
			.onConflict((conflict) => conflict.column('ingredient_id').doNothing())
			.returning('id')
			.executeTakeFirst();

		if (inserted) {
			return item;
		}

		const items = await this.listForHousehold(item.householdId);
		const listed = items.find(({ ingredientId }) => ingredientId === item.ingredientId);

		if (!listed) {
			throw new Error(`Ingredient ${item.ingredientId} is neither listed nor free to list`);
		}

		return listed;
	}

	async update(item: ShoppingItem) {
		await this.transactions
			.currentDatabase()
			.updateTable('shopping_items')
			.set({
				...amountColumns(item),
				category: item.category,
				state: item.state,
			})
			.where('id', '=', item.id)
			.where('household_id', '=', item.householdId.toString())
			.execute();
	}

	async delete(householdId: HouseholdIdentifier, ids: string[]) {
		if (ids.length === 0) {
			return;
		}

		await this.transactions
			.currentDatabase()
			.deleteFrom('shopping_items')
			.where('household_id', '=', householdId.toString())
			.where('id', 'in', ids)
			.execute();
	}
}
