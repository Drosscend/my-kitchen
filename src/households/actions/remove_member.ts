import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdRepository } from '#households/repositories/household_repository';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { CreatorStaysError, MemberNotFoundError, NotCreatorError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type RemoveMemberResult = Result<void, NotCreatorError | CreatorStaysError | MemberNotFoundError>;

/**
 * The creator removes a member, who leaves without taking anything.
 */
@inject()
export class RemoveMember {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		memberId: vine.string().transform((id) => UserIdentifier.fromString(id)),
	});

	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly households: HouseholdRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof RemoveMember.validator>): Promise<RemoveMemberResult> {
		const { householdId, memberId } = await RemoveMember.validator.validate(input);

		return this.transactions.run(async (): Promise<RemoveMemberResult> => {
			await this.households.lock(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (role !== 'creator') {
				return err({ type: 'not_creator' });
			}

			if (memberId.equals(actor.getIdentifier())) {
				return err({ type: 'creator_stays' });
			}

			const isRemoved = await this.households.removeMember(householdId, memberId);

			return isRemoved ? ok(undefined) : err({ type: 'member_not_found' });
		});
	}
}
