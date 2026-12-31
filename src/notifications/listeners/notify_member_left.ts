import { inject } from '@adonisjs/core';
import { Notify } from '#notifications/actions/notify';
import { NotifyMembers } from '#notifications/actions/notify_members';
import type { MemberLeft } from '#households/events/member_left';

@inject()
export default class NotifyMemberLeft {
	constructor(
		private readonly notifyMembers: NotifyMembers,
		private readonly notify: Notify,
	) {}

	async handle({ member, household, removedBy }: MemberLeft) {
		await this.notifyMembers.execute({
			householdId: household.id,
			except: removedBy ?? member.id,
			content: {
				type: 'member_left',
				memberName: member.name,
				household: { id: household.id.toString(), name: household.name },
			},
		});

		if (removedBy) {
			await this.notify.execute({
				userId: member.id,
				content: { type: 'membership_ended', householdName: household.name },
			});
		}
	}
}
