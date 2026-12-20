import { inject } from '@adonisjs/core';
import { err, ok, type Result } from '#core/result';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { MutedHouseholdRepository } from '#notifications/repositories/muted_household_repository';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { UserIdentifier } from '#identity/domain/user_identifier';

export interface FollowHouseholdAlertsParams {
	userId: UserIdentifier;
	householdId: HouseholdIdentifier;
	isFollowed: boolean;
}

export interface HouseholdNotFoundError {
	type: 'household_not_found';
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
		const role = await this.roles.execute(params.householdId, params.userId);

		if (!role) {
			return err({ type: 'household_not_found' });
		}

		await (params.isFollowed
			? this.muted.unmute(params.userId, params.householdId)
			: this.muted.mute(params.userId, params.householdId));

		return ok(undefined);
	}
}
