import { inject } from '@adonisjs/core';
import { isMobileSystem } from '#notifications/domain/device';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

export interface PushDevice {
	id: string;
	browser: string | null;
	system: string | null;
	isMobile: boolean;
	/**
	 * It lets the browser recognise itself in the list.
	 */
	endpoint: string;
	createdAt: Date;
}

@inject()
export class PushDevicesQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(actor: User): Promise<PushDevice[]> {
		const records = await this.transactions
			.currentDatabase()
			.selectFrom('push_subscriptions')
			.select(['id', 'browser', 'system', 'endpoint', 'created_at'])
			.where('user_id', '=', actor.id)
			.orderBy('created_at', 'desc')
			.execute();

		return records.map((record) => ({
			id: record.id,
			browser: record.browser,
			system: record.system,
			isMobile: isMobileSystem(record.system),
			endpoint: record.endpoint,
			createdAt: record.created_at,
		}));
	}
}
