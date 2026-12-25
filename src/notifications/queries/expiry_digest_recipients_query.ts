import { inject } from '@adonisjs/core';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { DEFAULT_NOTIFICATION_SETTINGS } from '#notifications/domain/notification_settings';
import { TransactionManager } from '#shared/services/transaction_manager';

export interface ExpiryDigestRecipient {
	userId: UserIdentifier;
	email: string;
	expiryMail: boolean;
}

@inject()
export class ExpiryDigestRecipientsQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(): Promise<ExpiryDigestRecipient[]> {
		const records = await this.transactions
			.currentDatabase()
			.selectFrom('users')
			.leftJoin('notification_settings', 'notification_settings.user_id', 'users.id')
			.select((column) => [
				'users.id',
				'users.email',
				column.fn
					.coalesce('notification_settings.expiry_mail', column.val(DEFAULT_NOTIFICATION_SETTINGS.expiryMail))
					.as('expiry_mail'),
			])
			.where('users.email_verified_at', 'is not', null)
			.where((where) =>
				where.or([
					where.fn.coalesce('notification_settings.expiry_mail', where.val(DEFAULT_NOTIFICATION_SETTINGS.expiryMail)),
					where.and([
						where.fn.coalesce('notification_settings.expiry_push', where.val(DEFAULT_NOTIFICATION_SETTINGS.expiryPush)),
						where.exists(
							where
								.selectFrom('push_subscriptions')
								.select('push_subscriptions.id')
								.whereRef('push_subscriptions.user_id', '=', 'users.id'),
						),
					]),
				]),
			)
			.orderBy('users.id')
			.execute();

		return records.map((record) => ({
			userId: UserIdentifier.fromString(record.id),
			email: record.email,
			expiryMail: record.expiry_mail,
		}));
	}
}
