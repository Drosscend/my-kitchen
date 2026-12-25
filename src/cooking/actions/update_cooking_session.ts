import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import {
	applyUpdate,
	SESSION_CODE_PATTERN,
	sessionExpiry,
	type CookingSession,
	type SessionNotFoundError,
} from '#cooking/domain/cooking_session';
import { CookingSessionRepository } from '#cooking/repositories/cooking_session_repository';
import { err, ok, type Result } from '#core/result';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { InferInput } from '@vinejs/vine/types';

type UpdateCookingSessionResult = Result<CookingSession, SessionNotFoundError>;

/**
 * It takes no actor: the code is the only credential. The change is stamped under the lock, or a device that polled the
 * previous one would take it for already seen.
 */
@inject()
export class UpdateCookingSession {
	static readonly validator = vine.create({
		code: vine.string().regex(SESSION_CODE_PATTERN),
		currentStepIndex: vine.number().withoutDecimals().optional(),
		activeTimers: vine
			.record(
				vine
					.object({
						total: vine.number().min(0),
						startedAt: vine.number(),
						pausedRemaining: vine.number().min(0).optional(),
					})
					.nullable(),
			)
			.optional(),
		closed: vine.boolean().optional(),
	});

	constructor(
		private readonly sessions: CookingSessionRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(input: InferInput<typeof UpdateCookingSession.validator>): Promise<UpdateCookingSessionResult> {
		const { code, ...update } = await UpdateCookingSession.validator.validate(input);

		return this.transactions.run(async (): Promise<UpdateCookingSessionResult> => {
			const session = await this.sessions.lockLive(code);

			if (!session) {
				return err({ type: 'session_not_found' });
			}

			const now = new Date();
			const state = applyUpdate(session.state, update, session.recipe.steps, now);
			await this.sessions.update({ code, state, updatedAt: now, expiresAt: sessionExpiry(state, now) });

			return ok({ ...session, state, updatedAt: now });
		});
	}
}
