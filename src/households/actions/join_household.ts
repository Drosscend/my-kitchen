import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { MemberJoined } from '#households/events/member_joined';
import { HouseholdInvitationRepository } from '#households/repositories/household_invitation_repository';
import { HouseholdRepository } from '#households/repositories/household_repository';
import { hashSecureToken } from '#identity/domain/secure_token';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { InvitationNotFoundError, UnverifiedEmailError } from '#households/domain/household_invitation';
import type { User } from '#identity/domain/user';
import type { Infer, InferInput } from '@vinejs/vine/types';

type JoinHouseholdError = InvitationNotFoundError | UnverifiedEmailError;

type JoinHouseholdResult = Result<HouseholdIdentifier, JoinHouseholdError>;

interface JoinedHousehold {
	household: { id: HouseholdIdentifier; name: string };
	isNewMember: boolean;
}

/**
 * A link stays open to others until it expires; an invitation sent to the address of the actor ends with it.
 */
@inject()
export class JoinHousehold {
	static readonly validator = vine.create({
		token: vine.string().optional(),
		invitationId: vine.string().optional(),
	});

	constructor(
		private readonly households: HouseholdRepository,
		private readonly invitations: HouseholdInvitationRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof JoinHousehold.validator>): Promise<JoinHouseholdResult> {
		const validated = await JoinHousehold.validator.validate(input);

		if (!actor.isEmailVerified) {
			return err({ type: 'unverified_email' });
		}

		const joined = await this.transactions.run(async (): Promise<Result<JoinedHousehold, JoinHouseholdError>> => {
			const found = await this.#findInvitation(actor, validated);

			if (!found) {
				return err({ type: 'invitation_not_found' });
			}

			const householdId = HouseholdIdentifier.fromString(found.householdId);
			const household = await this.households.lock(householdId);

			// The invitation may have ended while this waited for the lock.
			const invitation = await this.#findInvitation(actor, validated);

			if (!household || !invitation) {
				return err({ type: 'invitation_not_found' });
			}

			const isNewMember = await this.households.addMember(householdId, actor.getIdentifier());

			if (invitation.email === actor.email) {
				await this.invitations.delete(invitation.id);
			}

			return ok({ household: { id: householdId, name: household.name }, isNewMember });
		});

		if (!joined.ok) {
			return joined;
		}

		const { household, isNewMember } = joined.value;

		if (isNewMember) {
			await MemberJoined.dispatch(actor, household);
		}

		return ok(household.id);
	}

	async #findInvitation(actor: User, { token, invitationId }: Infer<typeof JoinHousehold.validator>) {
		if (token) {
			return this.invitations.findValidByTokenHash(hashSecureToken(token), new Date());
		}

		return invitationId ? this.invitations.findValidForEmail(invitationId, actor.email, new Date()) : null;
	}
}
