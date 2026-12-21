import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { applyUpdate, INITIAL_STATE, sessionExpiry, type CodeExhaustedError } from '#cooking/domain/cooking_session';
import { DEMO_RECIPE } from '#cooking/domain/demo_recipe';
import { CookingSessionRepository } from '#cooking/repositories/cooking_session_repository';
import { err, ok, type Result } from '#core/result';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { InferInput } from '@vinejs/vine/types';

/**
 * Turns the demo a visitor is playing with into a real session, at the
 * step and with the timers it had, so a phone can join it by its code. It
 * takes no actor: a visitor has no account.
 */
@inject()
export class StartDemoCookingSession {
	static readonly validator = vine.create({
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
		const update = await StartDemoCookingSession.validator.validate(input);

		return this.transactions.run(async (): Promise<Result<string, CodeExhaustedError>> => {
			const now = new Date();
			await this.sessions.deleteExpired(now);
			const state = applyUpdate(INITIAL_STATE, update, DEMO_RECIPE.steps, now);

			const code = await this.sessions.create({
				householdId: null,
				startedById: null,
				recipe: DEMO_RECIPE,
				state,
				expiresAt: sessionExpiry(state, now),
			});

			return code ? ok(code) : err({ type: 'code_exhausted' });
		});
	}
}
