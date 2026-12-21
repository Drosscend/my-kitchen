import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { appUrl } from '#config/app';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import {
	INVITATION_VALIDITY_DAYS,
	InvitationIdentifier,
	invitationPath,
} from '#households/domain/household_invitation';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdInvitationRepository } from '#households/repositories/household_invitation_repository';
import { HouseholdRepository } from '#households/repositories/household_repository';
import { generateSecureToken } from '#identity/domain/secure_token';
import { TransactionManager } from '#shared/services/transaction_manager';
import { addDays } from '#utils/dates';
import type { NotCreatorError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

/**
 * The address of the link, shown once: only its hash is kept.
 */
type CreateInvitationLinkResult = Result<string, NotCreatorError>;

/**
 * A link the creator hands out themselves, open to whoever holds it.
 */
@inject()
export class CreateInvitationLink {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
	});

	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly households: HouseholdRepository,
		private readonly invitations: HouseholdInvitationRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof CreateInvitationLink.validator>,
	): Promise<CreateInvitationLinkResult> {
		const { householdId } = await CreateInvitationLink.validator.validate(input);

		return this.transactions.run(async (): Promise<CreateInvitationLinkResult> => {
			await this.households.lock(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (role !== 'creator') {
				return err({ type: 'not_creator' });
			}

			const token = generateSecureToken();
			await this.invitations.create({
				id: InvitationIdentifier.generate(),
				householdId,
				invitedById: actor.getIdentifier(),
				email: null,
				tokenHash: token.hash,
				expiresAt: addDays(new Date(), INVITATION_VALIDITY_DAYS),
			});

			return ok(`${appUrl}${invitationPath(token.value)}`);
		});
	}
}
