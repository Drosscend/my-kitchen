import { inject } from '@adonisjs/core';
import { err, ok, type Result } from '#core/result';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { MutedHouseholdRepository } from '#notifications/repositories/muted_household_repository';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

export interface FollowHouseholdAlertsParams {
	actor: User;
	householdId: HouseholdIdentifier;
	isFollowed: boolean;
}

export type FollowHouseholdAlertsResult = Result<void, HouseholdNotFoundError>;

/**
 * Turns on or off the expiry alerts of one household of the user.
 */
@inject()
export class FollowHouseholdAlerts {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly muted: MutedHouseholdRepository,
	) {}

	async execute(params: FollowHouseholdAlertsParams): Promise<FollowHouseholdAlertsResult> {
		const role = await this.roles.execute(params.actor, params.householdId);

		if (!role) {
			return err({ type: 'household_not_found' });
		}

		await (params.isFollowed
			? this.muted.unmute(params.actor.getIdentifier(), params.householdId)
			: this.muted.mute(params.actor.getIdentifier(), params.householdId));

		return ok(undefined);
	}
}
