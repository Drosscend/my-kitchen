import { BaseEvent } from '@adonisjs/core/events';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

interface StartedSession {
	householdId: HouseholdIdentifier;
	code: string;
	recipeTitle: string;
	device: string | null;
}

/**
 * Dispatched after the commit: its listener calls the push services, which must not hold a transaction.
 */
export class CookingStarted extends BaseEvent {
	constructor(
		readonly user: User,
		readonly session: StartedSession,
	) {
		super();
	}
}
