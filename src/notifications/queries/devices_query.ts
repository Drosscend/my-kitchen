import { inject } from '@adonisjs/core';
import { DateTime } from 'luxon';
import { today } from '#core/dates';
import { deviceKindOf, type DeviceKind } from '#identity/domain/device';
import { SESSION_VALIDITY_DAYS } from '#identity/domain/session';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

export interface Device {
	id: string;
	browser: string | null;
	system: string | null;
	kind: DeviceKind;
	lastUsedOn: string;
	isCurrent: boolean;
	isNotified: boolean;
}

/**
 * The browsers signed in to the account, the one asking first.
 */
@inject()
export class DevicesQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(actor: User, { sessionId }: { sessionId: string }): Promise<Device[]> {
		const records = await this.transactions
			.currentDatabase()
			.selectFrom('sessions')
			.leftJoin('push_subscriptions', 'push_subscriptions.session_id', 'sessions.id')
			.select((eb) => [
				'sessions.id',
				'sessions.browser',
				'sessions.system',
				'sessions.last_used_at',
				eb('sessions.id', '=', sessionId).as('isCurrent'),
				eb('push_subscriptions.session_id', 'is not', null).as('isNotified'),
			])
			.where('sessions.user_id', '=', actor.id)
			.where('sessions.last_used_at', '>', DateTime.now().minus({ days: SESSION_VALIDITY_DAYS }).toJSDate())
			.orderBy('isCurrent', 'desc')
			.orderBy('sessions.last_used_at', 'desc')
			.execute();

		return records.map(({ last_used_at: lastUsedAt, ...record }) => ({
			...record,
			lastUsedOn: today(actor.timeZone, lastUsedAt),
			kind: deviceKindOf(record.system),
			isCurrent: Boolean(record.isCurrent),
			isNotified: Boolean(record.isNotified),
		}));
	}
}
