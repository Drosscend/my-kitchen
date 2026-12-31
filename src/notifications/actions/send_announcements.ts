import { inject } from '@adonisjs/core';
import logger from '@adonisjs/core/services/logger';
import { localeOf } from '#core/domain/locale';
import { NotifyDevices } from '#notifications/actions/notify_devices';
import { announcementPath } from '#notifications/domain/announcement';
import { AnnouncementRepository } from '#notifications/repositories/announcement_repository';
import { PushSubscriptionRepository } from '#notifications/repositories/push_subscription_repository';

/**
 * The bell reads the announcements by itself: only the devices have to be told.
 */
@inject()
export class SendAnnouncements {
	constructor(
		private readonly announcements: AnnouncementRepository,
		private readonly subscriptions: PushSubscriptionRepository,
		private readonly devices: NotifyDevices,
	) {}

	async execute(now = new Date()) {
		for (const { id, texts } of await this.announcements.claimUnpushed(now)) {
			for (const userId of await this.subscriptions.findUserIds()) {
				try {
					await this.devices.execute({
						userId,
						alert: 'announcement',
						message: (i18n) => {
							const { title, summary } = texts[localeOf(i18n.locale)];

							return { title, body: summary, url: announcementPath(id) };
						},
					});
				} catch (error) {
					logger.error({ err: error, userId: userId.toString(), announcementId: id }, 'announcement push failed');
				}
			}
		}
	}
}
