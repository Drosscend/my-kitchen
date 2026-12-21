import { inject } from '@adonisjs/core';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';

/**
 * Held until the end of the transaction by an operation that decides on the
 * whole kitchen of a household, so two of them never decide at once. It lets
 * through the rows that only refer to the household, which a stock change
 * holding an ingredient inserts: waiting for each other, both would fail.
 */
@inject()
export class HouseholdLock {
	constructor(private readonly transactions: TransactionManager) {}

	async acquire(householdId: HouseholdIdentifier) {
		await this.transactions
			.currentDatabase()
			.selectFrom('households')
			.select('id')
			.where('id', '=', householdId.toString())
			.forNoKeyUpdate()
			.execute();
	}
}
