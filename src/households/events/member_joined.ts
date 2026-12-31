import { BaseEvent } from '@adonisjs/core/events';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

/**
 * Dispatched after the commit: its listener calls the push services, which must not hold a transaction.
 */
export class MemberJoined extends BaseEvent {
	constructor(
		readonly user: User,
		readonly household: { id: HouseholdIdentifier; name: string },
	) {
		super();
	}
}
