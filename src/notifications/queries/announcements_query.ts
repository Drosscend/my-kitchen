import { inject } from '@adonisjs/core';
import { AccountCreationQuery } from '#identity/queries/account_creation_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { AnnouncementKind, AnnouncementTexts } from '#notifications/domain/announcement';

/**
 * Those published since a date, except the ones older than the account: what they announce is not new to it.
 */
@inject()
export class AnnouncementsQuery {
	constructor(
		private readonly transactions: TransactionManager,
		private readonly accountCreation: AccountCreationQuery,
	) {}

	async execute(actor: User, since: Date) {
		const announcements = await this.transactions
			.currentDatabase()
			.selectFrom('announcements')
			.select((eb) => [
				'id',
				'path',
				'published_at as publishedAt',
				eb.ref('kind').$castTo<AnnouncementKind>().as('kind'),
				eb.ref('texts').$castTo<AnnouncementTexts>().as('texts'),
			])
			.where('published_at', '>', since)
			.where('published_at', '<=', new Date())
			.execute();

		if (announcements.length === 0) {
			return [];
		}

		const createdAt = await this.accountCreation.execute(actor);

		return announcements
			.filter(({ publishedAt }) => publishedAt > createdAt)
			.map(({ texts, ...announcement }) => ({ ...announcement, ...texts[actor.locale] }));
	}
}
