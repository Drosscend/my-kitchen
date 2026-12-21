import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdRepository } from '#households/repositories/household_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { CreatorStaysError, HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type LeaveHouseholdResult = Result<void, HouseholdNotFoundError | CreatorStaysError>;

/**
 * A member leaves without taking anything: what they added stays with
 * the household. The last one out deletes it with its data.
 */
@inject()
export class LeaveHousehold {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
	});

	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly households: HouseholdRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof LeaveHousehold.validator>): Promise<LeaveHouseholdResult> {
		const { householdId } = await LeaveHousehold.validator.validate(input);

		return this.transactions.run(async (): Promise<LeaveHouseholdResult> => {
			await this.households.lock(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			if (role === 'creator') {
				return err({ type: 'creator_stays' });
			}

			await this.households.removeMember(householdId, actor.getIdentifier());
			await this.households.deleteIfEmpty(householdId);

			return ok(undefined);
		});
	}
}
