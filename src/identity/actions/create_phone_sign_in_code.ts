import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { DateTime } from 'luxon';
import { PHONE_SIGN_IN_CODE_VALIDITY_SECONDS } from '#identity/domain/phone_sign_in_code';
import { generateSecureToken } from '#identity/domain/secure_token';
import { SessionIdentifier } from '#identity/domain/session_identifier';
import { PhoneSignInCodeRepository } from '#identity/repositories/phone_sign_in_code_repository';
import { SessionRepository } from '#identity/repositories/session_repository';
import { UserRepository } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

@inject()
export class CreatePhoneSignInCode {
	static readonly validator = vine.create({
		sessionId: vine.string(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly sessions: SessionRepository,
		private readonly codes: PhoneSignInCodeRepository,
		private readonly transactions: TransactionManager,
	) {}

	/**
	 * A session closed since the request began shows a code that leads nowhere, or its device would sign in again.
	 */
	async execute(actor: User, input: InferInput<typeof CreatePhoneSignInCode.validator>) {
		const { sessionId } = await CreatePhoneSignInCode.validator.validate(input);
		const userId = actor.getIdentifier();
		const token = generateSecureToken();

		await this.transactions.run(async () => {
			await this.users.lockUserById(userId);

			const isOpen = await this.sessions.exists(userId, SessionIdentifier.fromString(sessionId));

			if (isOpen) {
				await this.codes.replaceForUser({
					userId,
					tokenHash: token.hash,
					expiresAt: DateTime.now().plus({ seconds: PHONE_SIGN_IN_CODE_VALIDITY_SECONDS }).toJSDate(),
				});
			}
		});

		return { token: token.value, secondsLeft: PHONE_SIGN_IN_CODE_VALIDITY_SECONDS };
	}
}
