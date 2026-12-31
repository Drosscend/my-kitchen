import { inject } from '@adonisjs/core';
import { DateTime } from 'luxon';
import { NOTIFICATION_RETENTION_DAYS } from '#notifications/domain/notification';
import { NotificationRepository } from '#notifications/repositories/notification_repository';

@inject()
export class DeleteOldNotifications {
	constructor(private readonly notifications: NotificationRepository) {}

	async execute() {
		await this.notifications.deleteBefore(DateTime.now().minus({ days: NOTIFICATION_RETENTION_DAYS }).toJSDate());
	}
}
