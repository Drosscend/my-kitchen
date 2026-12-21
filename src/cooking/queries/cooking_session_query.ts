import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { SESSION_CODE_PATTERN, type CookingSession, type CookingSessionState } from '#cooking/domain/cooking_session';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { RecipeView } from '#recipes/queries/recipe_query';
import type { InferInput } from '@vinejs/vine/types';

/**
 * It takes no actor on purpose: the code is the only credential, for a phone
 * without an account.
 */
@inject()
export class CookingSessionQuery {
	static readonly validator = vine.create({
		code: vine.string().trim().regex(SESSION_CODE_PATTERN),
	});

	constructor(private readonly transactions: TransactionManager) {}

	async execute(input: InferInput<typeof CookingSessionQuery.validator>): Promise<CookingSession | null> {
		const { code } = await CookingSessionQuery.validator.validate(input);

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
