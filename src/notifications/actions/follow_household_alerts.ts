import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { MutedHouseholdRepository } from '#notifications/repositories/muted_household_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type FollowHouseholdAlertsResult = Result<void, HouseholdNotFoundError>;

/**
 * Turns on or off the alerts of one household of the user.
 */
@inject()
export class FollowHouseholdAlerts {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		isFollowed: vine.boolean(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly muted: MutedHouseholdRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof FollowHouseholdAlerts.validator>,
	): Promise<FollowHouseholdAlertsResult> {
		const { householdId, isFollowed } = await FollowHouseholdAlerts.validator.validate(input);

		return this.transactions.run(async (): Promise<FollowHouseholdAlertsResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			await (isFollowed
				? this.muted.unmute(actor.getIdentifier(), householdId)
				: this.muted.mute(actor.getIdentifier(), householdId));

			return ok(undefined);
		});
	}
}
