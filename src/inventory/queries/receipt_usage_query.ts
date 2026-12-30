import { inject } from '@adonisjs/core';
import { DateTime } from 'luxon';
import { MONTHLY_RECEIPTS_PER_ACCOUNT } from '#inventory/domain/receipt';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

/**
 * The receipts the account had read this month, in all its households, those thrown away included.
 */
@inject()
export class ReceiptUsageQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(actor: User) {
		const { count } = await this.transactions
			.currentDatabase()
			.selectFrom('receipt_readings')
			.select((eb) => eb.fn.countAll<string>().as('count'))
			.where('user_id', '=', actor.getIdentifier().toString())
			.where('created_at', '>=', DateTime.now().setZone(actor.timeZone).startOf('month').toJSDate())
			.executeTakeFirstOrThrow();

		return { count: Number(count), limit: MONTHLY_RECEIPTS_PER_ACCOUNT };
	}
}
