import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { EmailAddress } from '#identity/domain/email_address';
import { EMAIL_CODE_PATTERN, hashEmailCode, type InvalidEmailCodeError } from '#identity/domain/email_code';
import { EmailVerificationTokenRepository } from '#identity/repositories/email_verification_token_repository';
import { PasswordResetTokenRepository } from '#identity/repositories/password_reset_token_repository';
import { UserRepository, type EmailAlreadyTakenError } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type EnterEmailCodeResult = Result<User, InvalidEmailCodeError | EmailAlreadyTakenError>;

@inject()
export class EnterEmailCode {
	static readonly validator = vine.create({
		code: vine.string().regex(EMAIL_CODE_PATTERN),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly tokens: EmailVerificationTokenRepository,
		private readonly resetTokens: PasswordResetTokenRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof EnterEmailCode.validator>): Promise<EnterEmailCodeResult> {
		const { code } = await EnterEmailCode.validator.validate(input);
		const userId = actor.getIdentifier();

		return this.transactions.run(async (): Promise<EnterEmailCodeResult> => {
			await this.users.lockUserById(userId);
			const token = await this.tokens.findValid(hashEmailCode(userId, code), new Date());
			const email = token ? EmailAddress.create(token.email) : null;

			if (!email?.ok) {
				return err({ type: 'invalid_email_code' });
			}

			const owner = await this.users.findUserByEmail(email.value);

			if (owner && owner.id !== actor.id) {
				return err({ type: 'email_already_taken' });
			}

			const user = await this.users.markEmailVerified(userId, email.value, new Date());
			await this.tokens.deleteForUser(userId);
			// A reset link may wait in the mailbox of a mistyped address.
			await this.resetTokens.deleteForUser(userId);

			return ok(user);
		});
	}
}
