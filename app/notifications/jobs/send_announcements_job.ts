import { inject } from '@adonisjs/core';
import logger from '@adonisjs/core/services/logger';
import { Job } from '@adonisjs/queue';
import { SendAnnouncements } from '#notifications/actions/send_announcements';

@inject()
export default class SendAnnouncementsJob extends Job {
	constructor(private readonly sendAnnouncements: SendAnnouncements) {
		super();
	}

	async execute() {
		await this.sendAnnouncements.execute();
	}

	override async failed(error: Error) {
		logger.error({ err: error }, 'announcements not sent');
	}
}
