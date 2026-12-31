import { inject } from '@adonisjs/core';
import logger from '@adonisjs/core/services/logger';
import { Job } from '@adonisjs/queue';
import { DeleteOldNotifications } from '#notifications/actions/delete_old_notifications';

@inject()
export default class DeleteOldNotificationsJob extends Job {
	constructor(private readonly deleteOldNotifications: DeleteOldNotifications) {
		super();
	}

	async execute() {
		await this.deleteOldNotifications.execute();
	}

	override async failed(error: Error) {
		logger.error({ err: error }, 'old notifications were not deleted');
	}
}
