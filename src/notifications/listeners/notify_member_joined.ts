import { inject } from '@adonisjs/core';
import { NotifyMembers } from '#notifications/actions/notify_members';
import type { MemberJoined } from '#households/events/member_joined';

@inject()
export default class NotifyMemberJoined {
	constructor(private readonly notifyMembers: NotifyMembers) {}

	async handle({ user, household }: MemberJoined) {
		await this.notifyMembers.execute({
			householdId: household.id,
			except: user.getIdentifier(),
			content: {
				type: 'member_joined',
				memberName: user.name,
				household: { id: household.id.toString(), name: household.name },
			},
		});
	}
}
