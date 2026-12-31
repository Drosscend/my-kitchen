import { inject } from '@adonisjs/core';
import { sql } from 'kysely';
import { TransactionManager } from '#shared/services/transaction_manager';

/**
 * The household of the session each code still opens. A code is given again once its session is over, so whoever kept
 * one checks that it still opens theirs.
 */
@inject()
export class OpenCookingSessionsQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(codes: string[]): Promise<Map<string, string | null>> {
		if (codes.length === 0) {
			return new Map();
		}

		const sessions = await this.transactions
			.currentDatabase()
			.selectFrom('cooking_sessions')
			.select(['code', 'household_id as householdId'])
			.where('code', 'in', codes)
			.where('expires_at', '>', new Date())
			.where(sql<boolean>`(state->>'closed')::boolean`, '=', false)
			.execute();

		return new Map(sessions.map(({ code, householdId }) => [code, householdId]));
	}
}
