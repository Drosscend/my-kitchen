import { inject } from '@adonisjs/core';
import { sql } from 'kysely';
import { NotificationIdentifier, type NotificationContent } from '#notifications/domain/notification';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { UserIdentifier } from '#identity/domain/user_identifier';

interface CreateNotificationPayload {
	userId: UserIdentifier;
	/**
	 * Null for one that outlives the membership, or that concerns several households.
	 */
	householdId: HouseholdIdentifier | null;
	content: NotificationContent;
}

@inject()
export class NotificationRepository {
	constructor(private readonly transactions: TransactionManager) {}

	async create({ userId, householdId, content }: CreateNotificationPayload) {
		const { type, ...data } = content;

		await this.transactions
			.currentDatabase()
			.insertInto('notifications')
			.values({
				id: NotificationIdentifier.generate().toString(),
				user_id: userId.toString(),
				household_id: householdId?.toString() ?? null,
				type,
				data: JSON.stringify(data),
			})
			.execute();
	}

	/**
	 * Never backwards: a page left open longer knows an older one.
	 */
	async markReadUntil(userId: UserIdentifier, readUntil: Date) {
		await this.transactions
			.currentDatabase()
			.insertInto('notification_reads')
			.values({ user_id: userId.toString(), read_until: readUntil })
			.onConflict((conflict) =>
				conflict.column('user_id').doUpdateSet({
					read_until: sql`greatest(notification_reads.read_until, excluded.read_until)`,
				}),
			)
			.execute();
	}

	async deleteBefore(date: Date) {
		await this.transactions.currentDatabase().deleteFrom('notifications').where('created_at', '<', date).execute();
	}
}
