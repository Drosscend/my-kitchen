import { inject } from '@adonisjs/core';
import { HouseholdInvitationRepository } from '#households/repositories/household_invitation_repository';

/**
 * An invitation holds the address of someone who may have no account: it goes once it can no longer be accepted. No one
 * is signed in when it runs.
 */
@inject()
export class DeleteExpiredInvitations {
	constructor(private readonly invitations: HouseholdInvitationRepository) {}

	async execute() {
		await this.invitations.deleteExpired(new Date());
	}
}
