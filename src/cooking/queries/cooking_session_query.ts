import { inject } from '@adonisjs/core';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { CookingSession, CookingSessionState } from '#cooking/domain/cooking_session';
import type { RecipeView } from '#recipes/queries/recipe_query';

/**
 * It takes no actor on purpose: the code is the only credential, for a phone
 * without an account.
 */
@inject()
export class CookingSessionQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(code: string): Promise<CookingSession | null> {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('cooking_sessions')
			.select((eb) => [
				'code',
				'updated_at as updatedAt',
				// Both columns are written by the repository from the typed values.
				eb.ref('recipe').$castTo<RecipeView>().as('recipe'),
				eb.ref('state').$castTo<CookingSessionState>().as('state'),
			])
			.where('code', '=', code)
			.where('expires_at', '>', new Date())
			.executeTakeFirst();

		return record ?? null;
	}
}
