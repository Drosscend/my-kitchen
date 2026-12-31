import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { MemberLeft } from '#households/events/member_left';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdRepository } from '#households/repositories/household_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { CreatorStaysError, HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type LeaveHouseholdError = HouseholdNotFoundError | CreatorStaysError;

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

	async execute(
		actor: User,
		input: InferInput<typeof LeaveHousehold.validator>,
	): Promise<Result<void, LeaveHouseholdError>> {
		const { householdId } = await LeaveHousehold.validator.validate(input);

		const left = await this.transactions.run(async (): Promise<Result<{ name: string }, LeaveHouseholdError>> => {
			const household = await this.households.lock(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!household || !role) {
				return err({ type: 'household_not_found' });
			}

			if (role === 'creator') {
				return err({ type: 'creator_stays' });
			}

			await this.households.removeMember(householdId, actor.getIdentifier());
			await this.households.deleteIfEmpty(householdId);

			return ok(household);
		});

		if (!left.ok) {
			return left;
		}

		await MemberLeft.dispatch(
			{ id: actor.getIdentifier(), name: actor.name },
			{ id: householdId, name: left.value.name },
			null,
		);

		return ok(undefined);
	}
}
