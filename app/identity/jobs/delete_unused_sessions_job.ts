import { inject } from '@adonisjs/core';
import logger from '@adonisjs/core/services/logger';
import { Job } from '@adonisjs/queue';
import { DeleteUnusedSessions } from '#identity/actions/delete_unused_sessions';

@inject()
export default class DeleteUnusedSessionsJob extends Job {
	constructor(private readonly deleteUnusedSessions: DeleteUnusedSessions) {
		super();
	}

	async execute() {
		await this.deleteUnusedSessions.execute();
	}

	override async failed(error: Error) {
		logger.error({ err: error }, 'unused sessions were not deleted');
	}
}
