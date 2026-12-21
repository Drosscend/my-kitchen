import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdInvitationRepository } from '#households/repositories/household_invitation_repository';
import type { InvitationNotFoundError } from '#households/domain/household_invitation';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type DeclineInvitationResult = Result<void, InvitationNotFoundError>;

/**
 * Ends an invitation sent to the address of the actor.
 */
@inject()
export class DeclineInvitation {
	static readonly validator = vine.create({
		invitationId: vine.string(),
	});

	constructor(private readonly invitations: HouseholdInvitationRepository) {}

	async execute(actor: User, input: InferInput<typeof DeclineInvitation.validator>): Promise<DeclineInvitationResult> {
		const { invitationId } = await DeclineInvitation.validator.validate(input);
		const isDeleted = await this.invitations.deleteValidForEmail(invitationId, actor.email, new Date());

		return isDeleted ? ok(undefined) : err({ type: 'invitation_not_found' });
	}
}
