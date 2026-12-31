import { BaseEvent } from '@adonisjs/core/events';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { UserIdentifier } from '#identity/domain/user_identifier';

/**
 * Dispatched after the commit: its listener calls the push services, which must not hold a transaction. `removedBy` is
 * null for a member who left by themselves.
 */
export class MemberLeft extends BaseEvent {
	constructor(
		readonly member: { id: UserIdentifier; name: string },
		readonly household: { id: HouseholdIdentifier; name: string },
		readonly removedBy: UserIdentifier | null,
	) {
		super();
	}
}
