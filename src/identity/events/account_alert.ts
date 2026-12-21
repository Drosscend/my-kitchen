import { BaseEvent } from '@adonisjs/core/events';
import type { User } from '#identity/domain/user';

export type AccountChange =
	| { type: 'password_changed' }
	| { type: 'email_changed' }
	| { type: 'google_linked' }
	| { type: 'google_unlinked' }
	| { type: 'application_connected'; clientName: string };

/**
 * A change of an account its owner hears about at once, on every device,
 * in case it was not them. Dispatched once the change is committed: its
 * listener calls the push services, which must not hold a transaction.
 */
export class AccountAlert extends BaseEvent {
	constructor(
		readonly user: User,
		readonly change: AccountChange,
	) {
		super();
	}
}
