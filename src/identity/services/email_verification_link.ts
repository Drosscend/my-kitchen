import { inject } from '@adonisjs/core';
import { appUrl } from '#config/app';
import { generateSecureToken } from '#identity/domain/secure_token';
import { TokenIdentifier } from '#identity/domain/token_identifier';
import EmailChangeMail from '#identity/mails/email_change_mail';
import EmailVerificationMail from '#identity/mails/email_verification_mail';
import { EmailVerificationTokenRepository } from '#identity/repositories/email_verification_token_repository';
import { addDays } from '#utils/dates';
import type { EmailAddress } from '#identity/domain/email_address';
import type { User } from '#identity/domain/user';

@inject()
export class EmailVerificationLink {
	constructor(private readonly tokens: EmailVerificationTokenRepository) {}

	/**
	 * The mail that confirms the address of an account, or the new one it asks for. The caller sends it once its
	 * transaction is committed.
	 */
	async issue(user: User, newEmail?: EmailAddress) {
		const email = newEmail ?? user.emailAddress;
		const token = generateSecureToken();

		await this.tokens.replaceForUser({
			id: TokenIdentifier.generate(),
			userId: user.getIdentifier(),
			email,
			tokenHash: token.hash,
			expiresAt: addDays(new Date(), 1),
		});

		const url = `${appUrl}/verify-email/${token.value}`;

		return newEmail
			? new EmailChangeMail(email.toString(), user.name, url, user.email)
			: new EmailVerificationMail(email.toString(), user.name, url);
	}
}
