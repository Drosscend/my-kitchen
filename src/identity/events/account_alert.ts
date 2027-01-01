import { BaseEvent } from '@adonisjs/core/events';
import type { Device } from '#identity/domain/device';
import type { User } from '#identity/domain/user';

type AccountChange =
	| { type: 'password_changed' }
	| { type: 'email_changed' }
	| { type: 'google_linked' }
	| { type: 'google_unlinked' }
	| { type: 'application_connected'; clientName: string }
	| { type: 'phone_signed_in'; device: Device };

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
