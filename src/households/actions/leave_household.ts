import { inject } from '@adonisjs/core';
import { err, ok, type Result } from '#core/result';
import { HouseholdRepository } from '#households/repositories/household_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { CreatorStaysError, MemberNotFoundError } from '#households/domain/household';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { UserIdentifier } from '#identity/domain/user_identifier';

export interface LeaveHouseholdParams {
	householdId: HouseholdIdentifier;
	userId: UserIdentifier;
}

export type LeaveHouseholdResult = Result<void, CreatorStaysError | MemberNotFoundError>;

/**
 * A member leaves without taking anything: what they added stays with
 * the household. The last one out deletes it with its data.
 */
@inject()
export class LeaveHousehold {
	constructor(
		private readonly households: HouseholdRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(params: LeaveHouseholdParams): Promise<LeaveHouseholdResult> {
		const household = await this.households.find(params.householdId);

		if (!household) {
			return err({ type: 'member_not_found' });
		}

		if (household.creatorId === params.userId.toString()) {
			return err({ type: 'creator_stays' });
		}

		return this.transactions.run(async () => {
			const removed = await this.households.removeMember(params.householdId, params.userId);

			if (!removed) {
				return err({ type: 'member_not_found' });
			}

			await this.households.deleteIfEmpty(params.householdId);

			return ok(undefined);
		});
	}
}
