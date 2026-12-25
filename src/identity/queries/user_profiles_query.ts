import { inject } from '@adonisjs/core';
import { localeOf, type Locale } from '#core/domain/locale';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { UserIdentifier } from '#identity/domain/user_identifier';

interface UserProfile {
	name: string;
	email: string;
	locale: Locale;
}

@inject()
export class UserProfilesQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(ids: UserIdentifier[]): Promise<Map<string, UserProfile>> {
		if (ids.length === 0) {
			return new Map();
		}

		const records = await this.transactions
			.currentDatabase()
			.selectFrom('users')
			.select(['id', 'name', 'email', 'locale'])
			.where(
				'id',
				'in',
				ids.map((id) => id.toString()),
			)
			.execute();

		return new Map(records.map(({ id, name, email, locale }) => [id, { name, email, locale: localeOf(locale) }]));
	}
}
