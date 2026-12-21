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
 * It takes no actor on purpose: the code is the only credential, and whoever
 * holds it, with or without an account, drives the steps and the timers.
 *
 * The server stamps every change: two devices have no clock in common.
 * The session row stays locked from the read to the write, so changes
 * from two devices are applied one after the other, each on the state
 * the previous one left. The stamp is taken under the lock: a device that
 * polled the previous change would take an earlier one for already seen.
 */
@inject()
export class UpdateCookingSession {
	static readonly validator = vine.create({
		code: vine.string().regex(SESSION_CODE_PATTERN),
		currentStepIndex: vine.number().withoutDecimals().optional(),
		// Only the timers that change, null for one that is reset.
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
