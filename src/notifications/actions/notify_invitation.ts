import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { VerifiedUserQuery } from '#identity/queries/verified_user_query';
import { NotifyDevices } from '#notifications/actions/notify_devices';
import type { InvitationSent } from '#households/events/invitation_sent';

/**
 * It only reaches the devices: the bell shows the invitation itself until it is answered.
 */
@inject()
export class NotifyInvitation {
	constructor(
		private readonly verifiedUsers: VerifiedUserQuery,
		private readonly roles: HouseholdRoleQuery,
		private readonly devices: NotifyDevices,
	) {}

	async execute({ householdId, householdName, inviterName, email, path }: InvitationSent['invitation']) {
		const userId = await this.verifiedUsers.execute(email);

		if (!userId) {
			return;
		}

		const role = await this.roles.execute({ id: userId.toString() }, householdId);

		if (role) {
			return;
		}

		await this.devices.execute({
			userId,
			alert: 'invitation',
			message: (i18n) => ({
				title: i18n.t('push.invitation.title', { inviter: inviterName, household: householdName }),
				body: i18n.t('push.invitation.body'),
				url: path,
			}),
		});
	}
}
