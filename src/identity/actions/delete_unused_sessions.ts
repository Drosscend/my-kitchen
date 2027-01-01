import { inject } from '@adonisjs/core';
import { DateTime } from 'luxon';
import { SESSION_VALIDITY_DAYS } from '#identity/domain/session';
import { SessionRepository } from '#identity/repositories/session_repository';

@inject()
export class DeleteUnusedSessions {
	constructor(private readonly sessions: SessionRepository) {}

	async execute() {
		await this.sessions.deleteUnusedSince(DateTime.now().minus({ days: SESSION_VALIDITY_DAYS }).toJSDate());
	}
}
