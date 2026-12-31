import { inject } from '@adonisjs/core';
import { HouseholdMemberIdsQuery } from '#households/queries/household_member_ids_query';
import { Notify } from '#notifications/actions/notify';
import { MutedMembersQuery } from '#notifications/queries/muted_members_query';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { UserIdentifier } from '#identity/domain/user_identifier';
import type { NotificationContent } from '#notifications/domain/notification';

interface NotifyMembersParams {
	householdId: HouseholdIdentifier;
	/**
	 * Whoever made the change, who knows about it.
	 */
	except: UserIdentifier;
	content: NotificationContent;
}

@inject()
export class NotifyMembers {
	constructor(
		private readonly members: HouseholdMemberIdsQuery,
		private readonly mutedMembers: MutedMembersQuery,
		private readonly notify: Notify,
	) {}

	async execute({ householdId, except, content }: NotifyMembersParams) {
		const [members, muted] = await Promise.all([
			this.members.execute(householdId),
			this.mutedMembers.execute(householdId),
		]);

		await Promise.all(
			members
				.filter((userId) => !userId.equals(except) && !muted.has(userId.toString()))
				.map((userId) => this.notify.execute({ userId, householdId, content })),
		);
	}
}
