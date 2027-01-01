import { inject } from '@adonisjs/core';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { TransactionManager } from '#shared/services/transaction_manager';

interface SavedSubscription {
	userId: UserIdentifier;
	sessionId: string;
	endpoint: string;
	p256dh: string;
	auth: string;
}

/**
 * A subscription belongs to the session of its browser: both end together.
 */
@inject()
export class PushSubscriptionRepository {
	constructor(private readonly transactions: TransactionManager) {}

	/**
	 * A browser keeps its endpoint from one session to the next, whoever signs in: the last one takes it.
	 */
	async save({ userId, sessionId, endpoint, p256dh, auth }: SavedSubscription) {
		await this.transactions.run(async () => {
			const database = this.transactions.currentDatabase();

			await database
				.deleteFrom('push_subscriptions')
				.where('session_id', '=', sessionId)
				.where('endpoint', '!=', endpoint)
				.execute();

			await database
				.insertInto('push_subscriptions')
				.columns(['session_id', 'endpoint', 'p256dh', 'auth'])
				.expression((eb) =>
					eb
						.selectFrom('sessions')
						.select([
							'sessions.id',
							eb.val(endpoint).as('endpoint'),
							eb.val(p256dh).as('p256dh'),
							eb.val(auth).as('auth'),
						])
						.where('sessions.id', '=', sessionId)
						.where('sessions.user_id', '=', userId.toString()),
				)
				.onConflict((conflict) => conflict.column('endpoint').doUpdateSet({ session_id: sessionId, p256dh, auth }))
				.execute();
		});
	}

	findForUser(userId: UserIdentifier) {
		return this.transactions
			.currentDatabase()
			.selectFrom('push_subscriptions')
			.innerJoin('sessions', 'sessions.id', 'push_subscriptions.session_id')
			.select([
				'push_subscriptions.session_id as deviceId',
				'push_subscriptions.endpoint',
				'push_subscriptions.p256dh',
				'push_subscriptions.auth',
			])
			.where('sessions.user_id', '=', userId.toString())
			.execute();
	}

	async findUserIds() {
		const records = await this.transactions
			.currentDatabase()
			.selectFrom('push_subscriptions')
			.innerJoin('sessions', 'sessions.id', 'push_subscriptions.session_id')
			.select('sessions.user_id')
			.distinct()
			.execute();

		return records.map(({ user_id: userId }) => UserIdentifier.fromString(userId));
	}

	async findOne(userId: UserIdentifier, sessionId: string) {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('push_subscriptions')
			.innerJoin('sessions', 'sessions.id', 'push_subscriptions.session_id')
			.select(['push_subscriptions.endpoint', 'push_subscriptions.p256dh', 'push_subscriptions.auth'])
			.where('sessions.user_id', '=', userId.toString())
			.where('sessions.id', '=', sessionId)
			.executeTakeFirst();

		return record ?? null;
	}

	async removeByEndpoint(endpoint: string) {
		await this.transactions
			.currentDatabase()
			.deleteFrom('push_subscriptions')
			.where('endpoint', '=', endpoint)
			.execute();
	}
}
