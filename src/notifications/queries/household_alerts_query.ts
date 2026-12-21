import { inject } from '@adonisjs/core';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { MemberHouseholdsQuery } from '#households/queries/member_households_query';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

export interface HouseholdAlerts {
	id: HouseholdIdentifier;
	name: string;
	/**
	 * Whether its expiry alerts reach the user: on until they mute it.
	 */
	isFollowed: boolean;
	/**
	 * Whether other people belong to it, whose cooking can reach the user.
	 */
	isShared: boolean;
}

/**
 * Every household of a user, the own one first, with whether its expiry
 * alerts reach them.
 */
@inject()
export class HouseholdAlertsQuery {
	constructor(
		private readonly memberHouseholds: MemberHouseholdsQuery,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: Pick<User, 'id'>): Promise<HouseholdAlerts[]> {
		const [households, muted] = await Promise.all([
			this.memberHouseholds.execute(UserIdentifier.fromString(actor.id)),
			this.transactions
				.currentDatabase()
				.selectFrom('muted_households')
				.select('household_id')
				.where('user_id', '=', actor.id)
				.execute(),
		]);

		const mutedIds = new Set(muted.map(({ household_id: householdId }) => householdId));

		return households.map(({ id, name, memberCount }) => ({
			id: HouseholdIdentifier.fromString(id),
			name,
			isFollowed: !mutedIds.has(id),
			isShared: memberCount > 1,
		}));
	}
}
