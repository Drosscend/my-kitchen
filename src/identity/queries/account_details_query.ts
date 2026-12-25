import { inject } from '@adonisjs/core';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

export interface AccountDetails {
	name: string;
	email: string;
	hasPassword: boolean;
	isGoogleLinked: boolean;
}

@inject()
export class AccountDetailsQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(actor: User): Promise<AccountDetails> {
		return this.transactions
			.currentDatabase()
			.selectFrom('users')
			.select((eb) => [
				'name',
				'email',
				eb('password', 'is not', null).$castTo<boolean>().as('hasPassword'),
				eb('google_id', 'is not', null).$castTo<boolean>().as('isGoogleLinked'),
			])
			.where('id', '=', actor.id)
			.executeTakeFirstOrThrow();
	}
}
