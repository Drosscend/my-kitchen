import { inject } from '@adonisjs/core';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { SessionIdentifier } from '#identity/domain/session_identifier';
import type { UserIdentifier } from '#identity/domain/user_identifier';

interface OpenedSession {
	id: SessionIdentifier;
	userId: UserIdentifier;
	browser: string | null;
	system: string | null;
	lastUsedAt: Date;
}

@inject()
export class SessionRepository {
	constructor(private readonly transactions: TransactionManager) {}

	async create(session: OpenedSession) {
		await this.transactions
			.currentDatabase()
			.insertInto('sessions')
			.values({
				id: session.id.toString(),
				user_id: session.userId.toString(),
				browser: session.browser,
				system: session.system,
				last_used_at: session.lastUsedAt,
			})
			.execute();
	}

	async exists(userId: UserIdentifier, id: SessionIdentifier) {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('sessions')
			.select('id')
			.where('user_id', '=', userId.toString())
			.where('id', '=', id.toString())
			.executeTakeFirst();

		return record !== undefined;
	}

	async recordUse(id: SessionIdentifier, usedAt: Date) {
		await this.transactions
			.currentDatabase()
			.updateTable('sessions')
			.set({ last_used_at: usedAt })
			.where('id', '=', id.toString())
			.execute();
	}

	async delete(userId: UserIdentifier, id: SessionIdentifier) {
		await this.transactions
			.currentDatabase()
			.deleteFrom('sessions')
			.where('user_id', '=', userId.toString())
			.where('id', '=', id.toString())
			.execute();
	}

	async deleteForUser(userId: UserIdentifier) {
		await this.transactions.currentDatabase().deleteFrom('sessions').where('user_id', '=', userId.toString()).execute();
	}

	async deleteOthers(userId: UserIdentifier, kept: SessionIdentifier) {
		await this.transactions
			.currentDatabase()
			.deleteFrom('sessions')
			.where('user_id', '=', userId.toString())
			.where('id', '!=', kept.toString())
			.execute();
	}

	async deleteUnusedSince(oldestUse: Date) {
		await this.transactions.currentDatabase().deleteFrom('sessions').where('last_used_at', '<=', oldestUse).execute();
	}
}
