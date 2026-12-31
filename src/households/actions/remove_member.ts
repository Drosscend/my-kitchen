import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { MemberLeft } from '#households/events/member_left';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdInvitationRepository } from '#households/repositories/household_invitation_repository';
import { HouseholdRepository } from '#households/repositories/household_repository';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { UserProfilesQuery } from '#identity/queries/user_profiles_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { CreatorStaysError, MemberNotFoundError, NotCreatorError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type RemoveMemberError = NotCreatorError | CreatorStaysError | MemberNotFoundError;

interface RemovedMember {
	memberName: string;
	householdName: string;
}

/**
 * The open links and the invitation of the address end with the membership, or the member would come back alone.
 */
@inject()
export class RemoveMember {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		memberId: vine.string().transform((id) => UserIdentifier.fromString(id)),
	});

	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly profiles: UserProfilesQuery,
		private readonly households: HouseholdRepository,
		private readonly invitations: HouseholdInvitationRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof RemoveMember.validator>,
	): Promise<Result<void, RemoveMemberError>> {
		const { householdId, memberId } = await RemoveMember.validator.validate(input);

		const removed = await this.transactions.run(async (): Promise<Result<RemovedMember, RemoveMemberError>> => {
			const household = await this.households.lock(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!household || role !== 'creator') {
				return err({ type: 'not_creator' });
			}

			if (memberId.equals(actor.getIdentifier())) {
				return err({ type: 'creator_stays' });
			}

			const profiles = await this.profiles.execute([memberId]);
			const member = profiles.get(memberId.toString());
			const isRemoved = await this.households.removeMember(householdId, memberId);

			if (!member || !isRemoved) {
				return err({ type: 'member_not_found' });
			}

			await this.invitations.deleteOpenTo(householdId, member.email);

			return ok({ memberName: member.name, householdName: household.name });
		});

		if (!removed.ok) {
			return removed;
		}

		const { memberName, householdName } = removed.value;
		await MemberLeft.dispatch(
			{ id: memberId, name: memberName },
			{ id: householdId, name: householdName },
			actor.getIdentifier(),
		);

		return ok(undefined);
	}
}
