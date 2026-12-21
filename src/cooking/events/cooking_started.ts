import { BaseEvent } from '@adonisjs/core/events';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

interface StartedSession {
	householdId: HouseholdIdentifier;
	code: string;
	recipeTitle: string;
	/**
	 * The push endpoint of the browser it was started from, when that browser
	 * has one: it needs no telling.
	 */
	device: string | null;
}

/**
 * A recipe a member started cooking in a household, announced so their
 * other devices and the other members can follow it. Dispatched once the
 * session is committed: its listener calls the push services, which must
 * not hold a transaction.
 */
export class CookingStarted extends BaseEvent {
	constructor(
		readonly user: User,
		readonly session: StartedSession,
	) {
		super();
	}
}
