import { inject } from '@adonisjs/core';
import { sql } from 'kysely';
import { TransactionManager } from '#shared/services/transaction_manager';

/**
 * Tells which of the codes still open a session. It takes no actor: the code is the only credential.
 */
@inject()
export class OpenCookingSessionsQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(codes: string[]): Promise<Set<string>> {
		if (codes.length === 0) {
			return new Set();
		}

		const sessions = await this.transactions
			.currentDatabase()
			.selectFrom('cooking_sessions')
			.select('code')
			.where('code', 'in', codes)
			.where('expires_at', '>', new Date())
			.where(sql<boolean>`(state->>'closed')::boolean`, '=', false)
			.execute();

		return new Set(sessions.map(({ code }) => code));
	}
}
