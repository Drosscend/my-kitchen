import { inject } from '@adonisjs/core';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { DEFAULT_NOTIFICATION_SETTINGS } from '#notifications/domain/notification_settings';
import { TransactionManager } from '#shared/services/transaction_manager';

export interface ExpiryDigestRecipient {
	userId: UserIdentifier;
	email: string;
	expiryMail: boolean;
}

/**
 * Confirmed accounts that kept the expiry mail on, or its push with a
 * device to receive it.
 */
@inject()
export class ExpiryDigestRecipientsQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(): Promise<ExpiryDigestRecipient[]> {
		const records = await this.transactions
			.currentDatabase()
			.selectFrom('users')
			.leftJoin('notification_settings', 'notification_settings.user_id', 'users.id')
			.select(({ fn, val }) => [
				'users.id',
				'users.email',
				fn
					.coalesce('notification_settings.expiry_mail', val(DEFAULT_NOTIFICATION_SETTINGS.expiryMail))
					.as('expiry_mail'),
			])
			.where('users.email_verified_at', 'is not', null)
			.where(({ and, exists, fn, or, selectFrom, val }) =>
				or([
					fn.coalesce('notification_settings.expiry_mail', val(DEFAULT_NOTIFICATION_SETTINGS.expiryMail)),
					and([
						fn.coalesce('notification_settings.expiry_push', val(DEFAULT_NOTIFICATION_SETTINGS.expiryPush)),
						exists(
							selectFrom('push_subscriptions')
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
