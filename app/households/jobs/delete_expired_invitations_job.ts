import { inject } from '@adonisjs/core';
import logger from '@adonisjs/core/services/logger';
import { Job } from '@adonisjs/queue';
import { DeleteExpiredInvitations } from '#households/actions/delete_expired_invitations';

@inject()
export default class DeleteExpiredInvitationsJob extends Job {
	constructor(private readonly deleteExpiredInvitations: DeleteExpiredInvitations) {
		super();
	}

	async execute() {
		await this.deleteExpiredInvitations.execute();
	}

	override async failed(error: Error) {
		logger.error({ err: error }, 'expired invitations were not deleted');
	}
}
