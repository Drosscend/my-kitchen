import { inject } from '@adonisjs/core';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { UserIdentifier } from '#identity/domain/user_identifier';
import type { Receipt } from '#inventory/domain/receipt';
import type { ReceiptReadingIdentifier } from '#inventory/domain/receipt_reading_identifier';

@inject()
export class ReceiptReadingRepository {
	constructor(private readonly transactions: TransactionManager) {}

	async insert(householdId: HouseholdIdentifier, userId: UserIdentifier, id: ReceiptReadingIdentifier) {
		await this.transactions
			.currentDatabase()
			.insertInto('receipt_readings')
			.values({
				id: id.toString(),
				household_id: householdId.toString(),
				user_id: userId.toString(),
				created_at: new Date(),
			})
			.execute();
	}

	async saveContent(id: ReceiptReadingIdentifier, content: Receipt) {
		await this.transactions
			.currentDatabase()
			.updateTable('receipt_readings')
			.set({ content: JSON.stringify(content) })
			.where('id', '=', id.toString())
			.execute();
	}

	/**
	 * Checked or thrown away, it still counts among the readings of the month.
	 */
	async clear(householdId: HouseholdIdentifier, id: string) {
		const result = await this.transactions
			.currentDatabase()
			.updateTable('receipt_readings')
			.set({ content: null })
			.where('household_id', '=', householdId.toString())
			.where('id', '=', id)
			.where('content', 'is not', null)
			.executeTakeFirst();

		return result.numUpdatedRows > 0n;
	}

	async delete(id: ReceiptReadingIdentifier) {
		await this.transactions.currentDatabase().deleteFrom('receipt_readings').where('id', '=', id.toString()).execute();
	}
}
