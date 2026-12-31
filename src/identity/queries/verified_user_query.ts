import { inject } from '@adonisjs/core';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { EmailAddress } from '#identity/domain/email_address';

/**
 * The account that confirmed an address. Never show its answer: it tells whether somebody has an account.
 */
@inject()
export class VerifiedUserQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(email: EmailAddress): Promise<UserIdentifier | null> {
		const user = await this.transactions
			.currentDatabase()
			.selectFrom('users')
			.select('id')
			.where('email', '=', email.toString())
			.where('email_verified_at', 'is not', null)
			.executeTakeFirst();

		return user ? UserIdentifier.fromString(user.id) : null;
	}
}
