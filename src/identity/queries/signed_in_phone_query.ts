import { inject } from '@adonisjs/core';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { Device } from '#identity/domain/device';
import type { User } from '#identity/domain/user';

/**
 * The phone that used the last code of the user, null as long as none did.
 */
@inject()
export class SignedInPhoneQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(actor: User): Promise<Device | null> {
		const phone = await this.transactions
			.currentDatabase()
			.selectFrom('phone_sign_in_codes')
			.innerJoin('sessions', 'sessions.id', 'phone_sign_in_codes.session_id')
			.select(['sessions.browser', 'sessions.system'])
			.where('phone_sign_in_codes.user_id', '=', actor.id)
			.executeTakeFirst();

		return phone ?? null;
	}
}
