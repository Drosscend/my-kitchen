import { inject } from '@adonisjs/core';
import { noticeKey, type ExpiryAlert } from '#notifications/domain/expiry_alert';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { UserIdentifier } from '#identity/domain/user_identifier';

@inject()
export class ExpiryNoticeRepository {
	constructor(private readonly transactions: TransactionManager) {}

	/**
	 * The status and date last told for each batch of the user, and whether
	 * its mail is still to send.
	 */
	async findForUser(userId: UserIdentifier) {
		const records = await this.transactions
			.currentDatabase()
			.selectFrom('expiry_notices')
			.select(['batch_id', 'status', 'expires_on', 'is_mail_pending'])
			.where('user_id', '=', userId.toString())
			.execute();

		return new Map(
			records.map((record) => [
				record.batch_id,
				{
					key: noticeKey({ status: record.status, expiresOn: record.expires_on }),
					isMailPending: record.is_mail_pending,
				},
			]),
		);
	}

	async record(userId: UserIdentifier, alerts: ExpiryAlert[], { isMailPending }: { isMailPending: boolean }) {
		await this.transactions
			.currentDatabase()
			.insertInto('expiry_notices')
			.values(
				alerts.map((alert) => ({
					batch_id: alert.batchId,
					user_id: userId.toString(),
					status: alert.status,
					expires_on: alert.expiresOn,
					is_mail_pending: isMailPending,
					notified_at: new Date(),
				})),
			)
			.onConflict((conflict) =>
				conflict.columns(['user_id', 'batch_id']).doUpdateSet((eb) => ({
					status: eb.ref('excluded.status'),
					expires_on: eb.ref('excluded.expires_on'),
					is_mail_pending: eb.ref('excluded.is_mail_pending'),
					notified_at: eb.ref('excluded.notified_at'),
				})),
			)
			.execute();
	}

	/**
	 * Forgets the batches that were used up or removed since. A cascading
	 * foreign key would also forget them on every edit of an ingredient,
	 * whose batches are rewritten whole under the same identifiers.
	 */
	async deleteOrphans() {
		await this.transactions
			.currentDatabase()
			.deleteFrom('expiry_notices')
			.where(({ not, exists, selectFrom }) =>
				not(
					exists(
						selectFrom('ingredient_batches')
							.select('ingredient_batches.id')
							.whereRef('ingredient_batches.id', '=', 'expiry_notices.batch_id'),
					),
				),
			)
			.execute();
	}
}
