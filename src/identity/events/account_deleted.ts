import { BaseEvent } from '@adonisjs/core/events';
import type { User } from '#identity/domain/user';

/**
 * Dispatched before the row goes, so a listener still reads what hangs off it.
 */
export class AccountDeleted extends BaseEvent {
	constructor(readonly user: User) {
		super();
	}
}
