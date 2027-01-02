import { BaseEvent } from '@adonisjs/core/events';
import type { User } from '#identity/domain/user';

/**
 * Dispatched inside the transaction that renames the user, who is still given under the former name.
 */
export class UserRenamed extends BaseEvent {
	constructor(
		readonly user: User,
		readonly newName: string,
	) {
		super();
	}
}
