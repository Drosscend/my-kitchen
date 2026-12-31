import { inject } from '@adonisjs/core';
import logger from '@adonisjs/core/services/logger';
import { NotifyDevices, type NotifyDevicesParams } from '#notifications/actions/notify_devices';
import { NotificationRepository } from '#notifications/repositories/notification_repository';
import { notificationMessage } from '#notifications/services/notification_message';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { UserIdentifier } from '#identity/domain/user_identifier';
import type { NotificationContent } from '#notifications/domain/notification';

interface NotifyParams {
	userId: UserIdentifier;
	householdId?: HouseholdIdentifier;
	alert: NotifyDevicesParams['alert'];
	content: NotificationContent;
}

/**
 * The bell keeps what the devices only show once, whatever the settings. It runs after the commit of the change it
 * tells, which a failure here never undoes.
 */
@inject()
export class Notify {
	constructor(
		private readonly notifications: NotificationRepository,
		private readonly devices: NotifyDevices,
	) {}

	async execute({ userId, householdId, alert, content }: NotifyParams) {
		try {
			await this.notifications.create({ userId, householdId: householdId ?? null, content });
		} catch (error) {
			logger.error({ err: error, userId: userId.toString(), type: content.type }, 'notification not kept');
		}

		await this.devices.execute({ userId, alert, message: (i18n) => notificationMessage(i18n, content) });
	}
}
