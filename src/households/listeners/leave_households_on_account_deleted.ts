import { inject } from '@adonisjs/core';
import { LeaveEveryHousehold } from '#households/actions/leave_every_household';
import type { AccountDeleted } from '#identity/events/account_deleted';

@inject()
export default class LeaveHouseholdsOnAccountDeleted {
	constructor(private readonly leaveEveryHousehold: LeaveEveryHousehold) {}

	async handle({ user }: AccountDeleted) {
		await this.leaveEveryHousehold.execute(user);
	}
}
