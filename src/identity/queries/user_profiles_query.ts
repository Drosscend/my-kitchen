import { inject } from '@adonisjs/core';
import { avatarOf, type AvatarName } from '#core/domain/avatar';
import { localeOf, type Locale } from '#core/domain/locale';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { UserIdentifier } from '#identity/domain/user_identifier';

interface UserProfile {
	name: string;
	email: string;
	avatar: AvatarName;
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
			.select(['id', 'name', 'email', 'avatar', 'locale'])
			.where(
				'id',
				'in',
				ids.map((id) => id.toString()),
			)
			.execute();

		return new Map(
			records.map(({ id, name, email, avatar, locale }) => [
				id,
				{ name, email, avatar: avatarOf(avatar), locale: localeOf(locale) },
			]),
		);
	}
}
