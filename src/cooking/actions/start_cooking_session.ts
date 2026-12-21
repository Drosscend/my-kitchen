import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { INITIAL_STATE, sessionExpiry, type CodeExhaustedError } from '#cooking/domain/cooking_session';
import { CookingStarted } from '#cooking/events/cooking_started';
import { CookingSessionRepository } from '#cooking/repositories/cooking_session_repository';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { RecipeQuery } from '#recipes/queries/recipe_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { RecipeNotFoundError } from '#recipes/domain/recipe';
import type { InferInput } from '@vinejs/vine/types';

type StartCookingSessionError = RecipeNotFoundError | CodeExhaustedError;

/**
 * Freezes a recipe of the household under a fresh six digit code and
 * announces it to the other devices of whoever started it and to the
 * other members. Expired sessions are swept on the way, the table never
 * needs a separate cleanup. RecipeQuery answers null to a stranger as for
 * an unknown recipe.
 */
@inject()
export class StartCookingSession {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		recipeId: vine.string(),
		// The push endpoint of the browser starting the session, if it has one.
		device: vine.string().url().maxLength(2048).optional(),
	});

	constructor(
		private readonly recipes: RecipeQuery,
		private readonly sessions: CookingSessionRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof StartCookingSession.validator>,
	): Promise<Result<string, StartCookingSessionError>> {
		const { householdId, recipeId, device } = await StartCookingSession.validator.validate(input);

		const started = await this.transactions.run(
			async (): Promise<Result<{ code: string; recipeTitle: string }, StartCookingSessionError>> => {
				const recipe = await this.recipes.execute(actor, householdId, recipeId);

				if (!recipe) {
					return err({ type: 'recipe_not_found' });
				}

				const now = new Date();
				await this.sessions.deleteExpired(now);

				const code = await this.sessions.create({
					householdId,
					startedById: actor.getIdentifier(),
					recipe,
					state: INITIAL_STATE,
					expiresAt: sessionExpiry(INITIAL_STATE, now),
				});

				return code ? ok({ code, recipeTitle: recipe.title }) : err({ type: 'code_exhausted' });
			},
		);

		if (!started.ok) {
			return started;
		}

		const { code, recipeTitle } = started.value;
		await CookingStarted.dispatch(actor, { householdId, code, recipeTitle, device: device ?? null });

		return ok(code);
	}
}
