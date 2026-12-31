import { inject } from '@adonisjs/core';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { AnnouncementTexts } from '#notifications/domain/announcement';

@inject()
export class AnnouncementRepository {
	constructor(private readonly transactions: TransactionManager) {}

	/**
	 * Claimed before they leave: a restart in the middle never pushes one twice.
	 */
	claimUnpushed(now: Date) {
		return this.transactions
			.currentDatabase()
			.updateTable('announcements')
			.set({ pushed_at: now })
			.where('is_pushed', '=', true)
			.where('pushed_at', 'is', null)
			.where('published_at', '<=', now)
			.returning((eb) => ['id', eb.ref('texts').$castTo<AnnouncementTexts>().as('texts')])
			.execute();
	}
}
