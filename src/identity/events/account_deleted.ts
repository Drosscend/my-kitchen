import { BaseEvent } from '@adonisjs/core/events';
import type { User } from '#identity/domain/user';

/**
 * Dispatched inside the transaction that deletes the account, just before
 * its row goes: a listener still reads what hangs off it.
 */
export class AccountDeleted extends BaseEvent {
	constructor(readonly user: User) {
		super();
	}
}
