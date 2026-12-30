import { BaseEvent } from '@adonisjs/core/events';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';

/**
 * Dispatched inside the transaction, once the pantry reads as changed.
 */
export class StockChanged extends BaseEvent {
	constructor(
		readonly user: User,
		readonly householdId: HouseholdIdentifier,
	) {
		super();
	}
}
