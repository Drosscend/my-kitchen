import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { SessionIdentifier } from '#identity/domain/session_identifier';
import { PhoneSignInCodeRepository } from '#identity/repositories/phone_sign_in_code_repository';
import { SessionRepository } from '#identity/repositories/session_repository';
import { UserRepository } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

/**
 * A session closed from another device may have shown a code, which must not open a new one.
 */
@inject()
export class CloseOtherSessions {
	static readonly validator = vine.create({
		sessionId: vine.string(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly sessions: SessionRepository,
		private readonly codes: PhoneSignInCodeRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof CloseOtherSessions.validator>) {
		const { sessionId } = await CloseOtherSessions.validator.validate(input);

		await this.transactions.run(async () => {
			await this.users.lockUserById(actor.getIdentifier());
			await this.codes.deleteForUser(actor.getIdentifier());
			await this.sessions.deleteOthers(actor.getIdentifier(), SessionIdentifier.fromString(sessionId));
		});
	}
}
