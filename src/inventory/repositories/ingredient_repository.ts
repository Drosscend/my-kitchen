import { inject } from '@adonisjs/core';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { parseCatalogValues } from '#inventory/domain/catalog';
import { parseExpiry } from '#inventory/domain/expiry';
import { Ingredient, parsePack } from '#inventory/domain/ingredient';
import { IngredientIdentifier } from '#inventory/domain/ingredient_identifier';
import { TransactionManager } from '#shared/services/transaction_manager';

/**
 * An ingredient spans two tables: the Action calling `insert` or `update` owns the transaction that keeps them
 * together.
 */
@inject()
export class IngredientRepository {
	constructor(private readonly transactions: TransactionManager) {}

	async insert(ingredient: Ingredient) {
		await this.transactions
			.currentDatabase()
			.insertInto('ingredients')
			.values({
				id: ingredient.id,
				household_id: ingredient.householdId.toString(),
				name: ingredient.name,
				unit: ingredient.unit,
				category: ingredient.category,
				state: ingredient.state,
				low_stock_threshold: ingredient.lowStockThreshold,
				last_batch_quantity: ingredient.lastBatchQuantity,
				last_batch_container: ingredient.lastPack.container,
				last_batch_size: ingredient.lastPack.size,
				last_batch_size_unit: ingredient.lastPack.sizeUnit,
				created_at: ingredient.createdAt,
				updated_at: ingredient.updatedAt,
			})
			.execute();
		await this.#insertBatches(ingredient);
	}

	async lock(householdId: HouseholdIdentifier, id: string) {
		const database = this.transactions.currentDatabase();

		const record = await database
			.selectFrom('ingredients')
			.selectAll()
			.where('household_id', '=', householdId.toString())
			.where('id', '=', id)
			.forNoKeyUpdate()
			.executeTakeFirst();

		if (!record) {
			return null;
		}

		const batches = await database
			.selectFrom('ingredient_batches')
			.selectAll()
			.where('ingredient_id', '=', id)
			.execute();

		return Ingredient.create({
			id: IngredientIdentifier.fromString(record.id),
			householdId: HouseholdIdentifier.fromString(record.household_id),
			name: record.name,
			...parseCatalogValues(record),
			lowStockThreshold: record.low_stock_threshold,
			lastBatchQuantity: record.last_batch_quantity,
			lastPack: parsePack({
				container: record.last_batch_container,
				size: record.last_batch_size,
				size_unit: record.last_batch_size_unit,
			}),
			batches: batches.map((batch) => ({
				id: batch.id,
				quantity: batch.quantity,
				...parsePack(batch),
				expiry: parseExpiry(batch),
				createdAt: batch.created_at,
			})),
			createdAt: record.created_at,
			updatedAt: record.updated_at,
		});
	}

	/**
	 * Batches are rewritten as a whole, keeping their identifiers.
	 */
	async update(ingredient: Ingredient) {
		const database = this.transactions.currentDatabase();

		await database
			.updateTable('ingredients')
			.set({
				name: ingredient.name,
				unit: ingredient.unit,
				category: ingredient.category,
				state: ingredient.state,
				low_stock_threshold: ingredient.lowStockThreshold,
				last_batch_quantity: ingredient.lastBatchQuantity,
				last_batch_container: ingredient.lastPack.container,
				last_batch_size: ingredient.lastPack.size,
				last_batch_size_unit: ingredient.lastPack.sizeUnit,
				updated_at: ingredient.updatedAt,
			})
			.where('id', '=', ingredient.id)
			.where('household_id', '=', ingredient.householdId.toString())
			.execute();
		await database.deleteFrom('ingredient_batches').where('ingredient_id', '=', ingredient.id).execute();
		await this.#insertBatches(ingredient);
	}

	async delete(householdId: HouseholdIdentifier, id: string) {
		const result = await this.transactions
			.currentDatabase()
			.deleteFrom('ingredients')
			.where('id', '=', id)
			.where('household_id', '=', householdId.toString())
			.executeTakeFirst();

		return result.numDeletedRows > 0n;
	}

	async #insertBatches(ingredient: Ingredient) {
		if (ingredient.batches.length === 0) {
			return;
		}

		await this.transactions
			.currentDatabase()
			.insertInto('ingredient_batches')
			.values(
				ingredient.batches.map((batch) => ({
					id: batch.id,
					ingredient_id: ingredient.id,
					quantity: batch.quantity,
					container: batch.container,
					size: batch.size,
					size_unit: batch.sizeUnit,
					expires_on: batch.expiry?.on ?? null,
					expiry_kind: batch.expiry?.kind ?? null,
					created_at: batch.createdAt,
				})),
			)
			.execute();
	}
}
