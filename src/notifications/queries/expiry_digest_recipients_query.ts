import { inject } from '@adonisjs/core';
import { DateTime } from 'luxon';
import { localeOf } from '#core/domain/locale';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { DEFAULT_NOTIFICATION_SETTINGS } from '#notifications/domain/notification_settings';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { MailRecipient } from '#shared/mails/application_mail';

const DIGEST_HOUR = 8;

export interface ExpiryDigestRecipient extends MailRecipient {
	userId: UserIdentifier;
	expiryMail: boolean;
}

@inject()
export class ExpiryDigestRecipientsQuery {
	constructor(private readonly transactions: TransactionManager) {}

	/**
	 * Those whose clock shows the hour of the digest.
	 */
	async execute(at: Date): Promise<ExpiryDigestRecipient[]> {
		const database = this.transactions.currentDatabase();
		const zones = await database.selectFrom('users').select('time_zone').distinct().execute();

		const morningZones = zones
			.map((record) => record.time_zone)
			.filter((zone) => DateTime.fromJSDate(at, { zone }).hour === DIGEST_HOUR);

		if (morningZones.length === 0) {
			return [];
		}

		const records = await database
			.selectFrom('users')
			.leftJoin('notification_settings', 'notification_settings.user_id', 'users.id')
			.select((column) => [
				'users.id',
				'users.email',
				'users.locale',
				'users.time_zone',
				column.fn
					.coalesce('notification_settings.expiry_mail', column.val(DEFAULT_NOTIFICATION_SETTINGS.expiryMail))
					.as('expiry_mail'),
			])
			.where('users.time_zone', 'in', morningZones)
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
			locale: localeOf(record.locale),
			timeZone: record.time_zone,
			expiryMail: record.expiry_mail,
		}));
	}
}
