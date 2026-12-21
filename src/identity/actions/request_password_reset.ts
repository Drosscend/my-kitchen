import { inject } from '@adonisjs/core';
import mail from '@adonisjs/mail/services/main';
import vine from '@vinejs/vine';
import { appUrl } from '#config/app';
import { EmailAddress, MAX_EMAIL_LENGTH } from '#identity/domain/email_address';
import { generateSecureToken } from '#identity/domain/secure_token';
import { TokenIdentifier } from '#identity/domain/token_identifier';
import PasswordResetMail from '#identity/mails/password_reset_mail';
import { PasswordResetTokenRepository } from '#identity/repositories/password_reset_token_repository';
import { UserRepository } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import { addHours } from '#utils/dates';
import type { InferInput } from '@vinejs/vine/types';

/**
 * Never reports whether the address exists: the caller gets the same
 * answer either way, only the mailbox learns the outcome.
 */
@inject()
export class RequestPasswordReset {
	static readonly validator = vine.create({
		email: vine.string().trim().email().maxLength(MAX_EMAIL_LENGTH),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly tokens: PasswordResetTokenRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(input: InferInput<typeof RequestPasswordReset.validator>): Promise<void> {
		const validated = await RequestPasswordReset.validator.validate(input);
		const email = EmailAddress.create(validated.email);

		if (!email.ok) {
			return;
		}

		const resetMail = await this.transactions.run(async () => {
			const user = await this.users.lockUserByEmail(email.value);

			if (!user) {
				return null;
			}

			const token = generateSecureToken();

			await this.tokens.replaceForUser({
				id: TokenIdentifier.generate(),
				userId: user.getIdentifier(),
				tokenHash: token.hash,
				expiresAt: addHours(new Date(), 1),
			});

			return new PasswordResetMail(user.email, user.name, `${appUrl}/reset-password/${token.value}`);
		});

		if (resetMail) {
			await mail.sendLater(resetMail);
		}
	}
}
