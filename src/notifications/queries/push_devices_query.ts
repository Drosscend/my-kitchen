import { inject } from '@adonisjs/core';
import { isMobileDevice } from '#notifications/domain/device_label';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

export interface PushDevice {
	id: string;
	label: string;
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
			.select(['id', 'label', 'endpoint', 'created_at'])
			.where('user_id', '=', actor.id)
			.orderBy('created_at', 'desc')
			.execute();

		return records.map((record) => ({
			id: record.id,
			label: record.label,
			isMobile: isMobileDevice(record.label),
			endpoint: record.endpoint,
			createdAt: record.created_at,
		}));
	}
}
