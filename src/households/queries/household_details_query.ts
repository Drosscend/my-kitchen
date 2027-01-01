import { inject } from '@adonisjs/core';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { UserProfilesQuery } from '#identity/queries/user_profiles_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { AvatarName } from '#core/domain/avatar';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

interface HouseholdMember {
	id: string;
	name: string;
	email: string;
	avatar: AvatarName;
	isCreator: boolean;
}

interface PendingInvitation {
	id: string;
	/**
	 * Null for a link the creator hands out themselves.
	 */
	email: string | null;
	expiresAt: Date;
}

export interface HouseholdDetails {
	id: string;
	name: string;
	/**
	 * Null once the creator deleted their account.
	 */
	creatorId: string | null;
	members: HouseholdMember[];
	/**
	 * Empty for a member who is not the creator: it holds the addresses of people outside the household.
	 */
	invitations: PendingInvitation[];
	canManage: boolean;
}

@inject()
export class HouseholdDetailsQuery {
	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
		private readonly profiles: UserProfilesQuery,
	) {}

	async execute(actor: User, householdId: HouseholdIdentifier): Promise<HouseholdDetails | null> {
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const database = this.transactions.currentDatabase();

		const [household, members, invitations] = await Promise.all([
			database
				.selectFrom('households')
				.select(['id', 'name', 'creator_id as creatorId'])
				.where('id', '=', householdId.toString())
				.executeTakeFirstOrThrow(),
			database
				.selectFrom('household_members')
				.select('user_id as userId')
				.where('household_id', '=', householdId.toString())
				.orderBy('joined_at')
				.orderBy('user_id')
				.execute(),
			database
				.selectFrom('household_invitations')
				.select(['id', 'email', 'expires_at as expiresAt'])
				.where('household_id', '=', householdId.toString())
				.where('expires_at', '>', new Date())
				.orderBy('created_at')
				.orderBy('id')
				.execute(),
		]);

		const profiles = await this.profiles.execute(members.map(({ userId }) => UserIdentifier.fromString(userId)));

		return {
			...household,
			canManage: role === 'creator',
			members: members.flatMap(({ userId }) => {
				const profile = profiles.get(userId);

				return profile ? [{ id: userId, ...profile, isCreator: userId === household.creatorId }] : [];
			}),
			invitations: role === 'creator' ? invitations : [],
		};
	}
}
