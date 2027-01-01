import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { DateTime } from 'luxon';
import { SESSION_VALIDITY_DAYS } from '#identity/domain/session';
import { SessionIdentifier } from '#identity/domain/session_identifier';
import { SessionRepository } from '#identity/repositories/session_repository';
import { UserRepository } from '#identity/repositories/user_repository';
import type { InferInput } from '@vinejs/vine/types';

@inject()
export class ResumeSession {
	static readonly validator = vine.create({
		sessionId: vine.string(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly sessions: SessionRepository,
	) {}

	/**
	 * Every request resumes the session, so its last use is only written once an hour.
	 */
	async execute(input: InferInput<typeof ResumeSession.validator>) {
		const { sessionId } = await ResumeSession.validator.validate(input);
		const id = SessionIdentifier.fromString(sessionId);
		const now = DateTime.now();
		const session = await this.users.findUserBySession(id, now.minus({ days: SESSION_VALIDITY_DAYS }).toJSDate());

		if (!session) {
			return null;
		}

		if (session.lastUsedAt <= now.minus({ hours: 1 }).toJSDate()) {
			await this.sessions.recordUse(id, now.toJSDate());
		}

		return session.user;
	}
}
