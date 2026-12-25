import { inject } from '@adonisjs/core';
import { I18n } from '@adonisjs/i18n';
import mail from '@adonisjs/mail/services/main';
import vine from '@vinejs/vine';
import { DateTime } from 'luxon';
import { appUrl } from '#config/app';
import { EmailAddress, MAX_EMAIL_LENGTH } from '#identity/domain/email_address';
import { generateSecureToken } from '#identity/domain/secure_token';
import { TokenIdentifier } from '#identity/domain/token_identifier';
import PasswordResetMail from '#identity/mails/password_reset_mail';
import { PasswordResetTokenRepository } from '#identity/repositories/password_reset_token_repository';
import { UserRepository } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { InferInput } from '@vinejs/vine/types';

/**
 * The caller gets the same answer whether the address exists or not.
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
		private readonly i18n: I18n,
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
				expiresAt: DateTime.now().plus({ hours: 1 }).toJSDate(),
			});

			return new PasswordResetMail(user.email, `${appUrl}/reset-password/${token.value}`, this.i18n);
		});

		if (resetMail) {
			await mail.sendLater(resetMail);
		}
	}
}
