import { inject } from '@adonisjs/core';
import { localeOf, type Locale } from '#core/domain/locale';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

export interface AccountDetails {
	name: string;
	email: string;
	hasPassword: boolean;
	isGoogleLinked: boolean;
	locale: Locale;
	timeZone: string;
}

@inject()
export class AccountDetailsQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(actor: User): Promise<AccountDetails> {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('users')
			.select((eb) => [
				'name',
				'email',
				'locale',
				'time_zone as timeZone',
				eb('password', 'is not', null).$castTo<boolean>().as('hasPassword'),
				eb('google_id', 'is not', null).$castTo<boolean>().as('isGoogleLinked'),
			])
			.where('id', '=', actor.id)
			.executeTakeFirstOrThrow();

		return { ...record, locale: localeOf(record.locale) };
	}
}
