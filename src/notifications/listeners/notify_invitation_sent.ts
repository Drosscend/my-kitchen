import { inject } from '@adonisjs/core';
import logger from '@adonisjs/core/services/logger';
import { NotifyInvitation } from '#notifications/actions/notify_invitation';
import type { InvitationSent } from '#households/events/invitation_sent';

@inject()
export default class NotifyInvitationSent {
	constructor(private readonly notifyInvitation: NotifyInvitation) {}

	/**
	 * Not awaited: the time the answer takes would tell the creator whether the address has an account.
	 */
	handle({ invitation }: InvitationSent) {
		void this.notifyInvitation.execute(invitation).catch((error) => {
			logger.error({ err: error }, 'invitation push failed');
		});
	}
}
