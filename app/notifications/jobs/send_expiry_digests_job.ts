import { inject } from '@adonisjs/core';
import logger from '@adonisjs/core/services/logger';
import { Job } from '@adonisjs/queue';
import { SendExpiryDigests } from '#notifications/actions/send_expiry_digests';

@inject()
export default class SendExpiryDigestsJob extends Job {
	constructor(private readonly sendExpiryDigests: SendExpiryDigests) {
		super();
	}

	async execute() {
		const { sent, failed } = await this.sendExpiryDigests.execute();
		logger.info({ sent, failed }, 'expiry digests sent');
	}

	override async failed(error: Error) {
		logger.error({ err: error }, 'expiry digests failed');
	}
}
