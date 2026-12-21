import { BaseEvent } from '@adonisjs/core/events';
import type { User } from '#identity/domain/user';

/**
 * Dispatched inside the transaction that creates the account, so what
 * other capabilities open for it commits or fails with it.
 */
export class AccountCreated extends BaseEvent {
	constructor(readonly user: User) {
		super();
	}
}
