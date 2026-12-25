import { inject } from '@adonisjs/core';
import i18nManager from '@adonisjs/i18n/services/main';
import vine from '@vinejs/vine';
import { applyUpdate, INITIAL_STATE, sessionExpiry, type CodeExhaustedError } from '#cooking/domain/cooking_session';
import { demoRecipe } from '#cooking/domain/demo_recipe';
import { CookingSessionRepository } from '#cooking/repositories/cooking_session_repository';
import { locales } from '#core/domain/locale';
import { err, ok, type Result } from '#core/result';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { InferInput } from '@vinejs/vine/types';

/**
 * It takes no actor: a visitor has no account.
 */
@inject()
export class StartDemoCookingSession {
	static readonly validator = vine.create({
		locale: vine.enum(locales),
		currentStepIndex: vine.number().withoutDecimals(),
		activeTimers: vine.record(
			vine.object({
				total: vine.number().min(0),
				startedAt: vine.number(),
				pausedRemaining: vine.number().min(0).optional(),
			}),
		),
	});

	constructor(
		private readonly sessions: CookingSessionRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		input: InferInput<typeof StartDemoCookingSession.validator>,
	): Promise<Result<string, CodeExhaustedError>> {
		const { locale, ...update } = await StartDemoCookingSession.validator.validate(input);
		const recipe = demoRecipe(i18nManager.locale(locale));

		return this.transactions.run(async (): Promise<Result<string, CodeExhaustedError>> => {
			const now = new Date();
			await this.sessions.deleteExpired(now);
			const state = applyUpdate(INITIAL_STATE, update, recipe.steps, now);

			const code = await this.sessions.create({
				householdId: null,
				startedById: null,
				recipe,
				state,
				expiresAt: sessionExpiry(state, now),
			});

			return code ? ok(code) : err({ type: 'code_exhausted' });
		});
	}
}
