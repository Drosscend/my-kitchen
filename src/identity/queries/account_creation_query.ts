import { inject } from '@adonisjs/core';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

@inject()
export class AccountCreationQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(actor: User): Promise<Date> {
		const { created_at: createdAt } = await this.transactions
			.currentDatabase()
			.selectFrom('users')
			.select('created_at')
			.where('id', '=', actor.id)
			.executeTakeFirstOrThrow();

		return createdAt;
	}
}
