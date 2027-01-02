import { inject } from '@adonisjs/core';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

/**
 * The address the last code went to, which differs from the one of the account once it was corrected.
 */
@inject()
export class EmailToVerifyQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(actor: User) {
		const token = await this.transactions
			.currentDatabase()
			.selectFrom('email_verification_tokens')
			.select('email')
			.where('user_id', '=', actor.id)
			.executeTakeFirst();

		return token?.email ?? actor.email;
	}
}
