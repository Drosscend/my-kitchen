import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { SessionIdentifier } from '#identity/domain/session_identifier';
import { SessionRepository } from '#identity/repositories/session_repository';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

@inject()
export class CloseSession {
	static readonly validator = vine.create({
		sessionId: vine.string(),
	});

	constructor(private readonly sessions: SessionRepository) {}

	async execute(actor: User, input: InferInput<typeof CloseSession.validator>) {
		const { sessionId } = await CloseSession.validator.validate(input);

		await this.sessions.delete(actor.getIdentifier(), SessionIdentifier.fromString(sessionId));
	}
}
