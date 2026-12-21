import { inject } from '@adonisjs/core';
import { hashSecureToken } from '#identity/domain/secure_token';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { UserProfilesQuery } from '#identity/queries/user_profiles_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

export interface InvitationView {
	householdId: string;
	householdName: string;
	inviterName: string;
	expiresAt: Date;
	/**
	 * Whether the visitor already belongs to the household.
	 */
	isMember: boolean;
}

/**
 * What the link of an invitation opens, while it is valid, to whoever
 * holds it: a visitor without an account too.
 */
@inject()
export class InvitationQuery {
	constructor(
		private readonly transactions: TransactionManager,
		private readonly profiles: UserProfilesQuery,
	) {}

	async execute(visitor: User | undefined, token: string): Promise<InvitationView | null> {
		const invitation = await this.transactions
			.currentDatabase()
			.selectFrom('household_invitations')
			.innerJoin('households', 'households.id', 'household_invitations.household_id')
			.select((eb) => [
				'households.id as householdId',
				'households.name as householdName',
				'household_invitations.invited_by_id as invitedById',
				'household_invitations.expires_at as expiresAt',
				eb
					.exists(
						eb
							.selectFrom('household_members')
							.select('household_members.user_id')
							.whereRef('household_members.household_id', '=', 'households.id')
							.where('household_members.user_id', '=', visitor?.id ?? null),
					)
					.$castTo<boolean>()
					.as('isMember'),
			])
			.where('household_invitations.token_hash', '=', hashSecureToken(token))
			.where('household_invitations.expires_at', '>', new Date())
			.executeTakeFirst();

		if (!invitation) {
			return null;
		}

		const inviterId = UserIdentifier.fromString(invitation.invitedById);
		const profiles = await this.profiles.execute([inviterId]);
		const inviter = profiles.get(inviterId.toString());

		return {
			householdId: invitation.householdId,
			householdName: invitation.householdName,
			inviterName: inviter?.name ?? '',
			expiresAt: new Date(invitation.expiresAt),
			isMember: invitation.isMember,
		};
	}
}
