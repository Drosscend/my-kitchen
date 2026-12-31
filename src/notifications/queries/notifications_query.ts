import { inject } from '@adonisjs/core';
import i18nManager from '@adonisjs/i18n/services/main';
import { DateTime } from 'luxon';
import { OpenCookingSessionsQuery } from '#cooking/queries/open_cooking_sessions_query';
import { NOTIFICATION_RETENTION_DAYS, type NotificationContent } from '#notifications/domain/notification';
import { notificationMessage } from '#notifications/services/notification_message';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { ExpiryAlertStatus } from '#notifications/domain/expiry_alert';
import type { I18n } from '@adonisjs/i18n';

export interface NotificationView {
	id: string;
	type: NotificationContent['type'];
	title: string;
	body: string;
	url: string;
	stamps: { tone: ExpiryAlertStatus; text: string }[];
	createdAt: Date;
	isUnread: boolean;
}

const SHOWN_NOTIFICATIONS = 50;

function wordsOf(i18n: I18n, content: NotificationContent) {
	const message = notificationMessage(i18n, content);

	if (content.type !== 'expiry_digest') {
		return { ...message, stamps: [] };
	}

	return {
		...message,
		body: content.households[0].name,
		stamps: content.counts.map(({ status, count }) => ({
			tone: status,
			text: i18n.t(`push.expiry.count.${status}`, { count }),
		})),
	};
}

@inject()
export class NotificationsQuery {
	constructor(
		private readonly transactions: TransactionManager,
		private readonly openSessions: OpenCookingSessionsQuery,
	) {}

	async execute(actor: User): Promise<NotificationView[]> {
		const database = this.transactions.currentDatabase();

		const [records, read] = await Promise.all([
			database
				.selectFrom('notifications')
				.select(['id', 'type', 'data', 'household_id as householdId', 'created_at as createdAt'])
				.where('user_id', '=', actor.id)
				.where('created_at', '>', DateTime.now().minus({ days: NOTIFICATION_RETENTION_DAYS }).toJSDate())
				.orderBy('created_at', 'desc')
				.limit(SHOWN_NOTIFICATIONS)
				.execute(),
			database
				.selectFrom('notification_reads')
				.select('read_until as until')
				.where('user_id', '=', actor.id)
				.executeTakeFirst(),
		]);

		const notifications = records.map(({ id, type, data, householdId, createdAt }) => ({
			id,
			householdId,
			createdAt,
			// SAFETY: `NotificationRepository.create` alone writes these two columns, out of one content.
			content: { type, ...(data as object) } as NotificationContent,
		}));

		const openSessions = await this.openSessions.execute(
			notifications.flatMap(({ content }) => (content.type === 'household_cooking' ? [content.code] : [])),
		);

		const i18n = i18nManager.locale(actor.locale);

		return notifications
			.filter(
				({ content, householdId }) =>
					content.type !== 'household_cooking' || openSessions.get(content.code) === householdId,
			)
			.map(({ id, createdAt, content }) => ({
				id,
				type: content.type,
				...wordsOf(i18n, content),
				createdAt,
				isUnread: !read || createdAt > read.until,
			}));
	}
}
