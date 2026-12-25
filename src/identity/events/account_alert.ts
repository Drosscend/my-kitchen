import { BaseEvent } from '@adonisjs/core/events';
import type { User } from '#identity/domain/user';

export type AccountChange =
	| { type: 'password_changed' }
	| { type: 'email_changed' }
	| { type: 'google_linked' }
	| { type: 'google_unlinked' }
	| { type: 'application_connected'; clientName: string };

/**
 * Dispatched after the commit: its listener calls the push services, which must not hold a transaction.
 */
export class AccountAlert extends BaseEvent {
	constructor(
		readonly user: User,
		readonly change: AccountChange,
	) {
		super();
	}
}
