import { BaseEvent } from '@adonisjs/core/events';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { EmailAddress } from '#identity/domain/email_address';

interface SentInvitation {
	householdId: HouseholdIdentifier;
	householdName: string;
	inviterName: string;
	email: EmailAddress;
	path: string;
}

/**
 * Dispatched after the commit: its listener calls the push services, which must not hold a transaction.
 */
export class InvitationSent extends BaseEvent {
	constructor(readonly invitation: SentInvitation) {
		super();
	}
}
