import { inject } from '@adonisjs/core';
import { I18n } from '@adonisjs/i18n';
import { DateTime } from 'luxon';
import { appUrl } from '#config/app';
import { generateSecureToken } from '#identity/domain/secure_token';
import { TokenIdentifier } from '#identity/domain/token_identifier';
import EmailChangeMail from '#identity/mails/email_change_mail';
import EmailVerificationMail from '#identity/mails/email_verification_mail';
import { EmailVerificationTokenRepository } from '#identity/repositories/email_verification_token_repository';
import type { EmailAddress } from '#identity/domain/email_address';
import type { User } from '#identity/domain/user';

@inject()
export class EmailVerificationLink {
	constructor(
		private readonly tokens: EmailVerificationTokenRepository,
		private readonly i18n: I18n,
	) {}

	/**
	 * The caller sends the mail once its transaction is committed.
	 */
	async issue(user: User, newEmail?: EmailAddress) {
		const email = newEmail ?? user.emailAddress;
		const token = generateSecureToken();

		await this.tokens.replaceForUser({
			id: TokenIdentifier.generate(),
			userId: user.getIdentifier(),
			email,
			tokenHash: token.hash,
			expiresAt: DateTime.now().plus({ days: 1 }).toJSDate(),
		});

		const url = `${appUrl}/verify-email/${token.value}`;

		return newEmail
			? new EmailChangeMail(email.toString(), url, user.email, this.i18n)
			: new EmailVerificationMail(email.toString(), user.name, url, this.i18n);
	}
}
