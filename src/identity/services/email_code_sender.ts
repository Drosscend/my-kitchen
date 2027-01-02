import { inject } from '@adonisjs/core';
import mail from '@adonisjs/mail/services/main';
import { DateTime } from 'luxon';
import { EMAIL_CODE_VALIDITY_HOURS, generateEmailCode } from '#identity/domain/email_code';
import { TokenIdentifier } from '#identity/domain/token_identifier';
import EmailCodeMail from '#identity/mails/email_code_mail';
import { EmailVerificationTokenRepository } from '#identity/repositories/email_verification_token_repository';
import type { EmailAddress } from '#identity/domain/email_address';
import type { User } from '#identity/domain/user';

/**
 * The caller owns the transaction, which saves the code and its mail together.
 */
@inject()
export class EmailCodeSender {
	constructor(private readonly tokens: EmailVerificationTokenRepository) {}

	async send(user: User, email: EmailAddress) {
		const code = generateEmailCode(user.getIdentifier());

		await this.tokens.replaceForUser({
			id: TokenIdentifier.generate(),
			userId: user.getIdentifier(),
			email,
			tokenHash: code.hash,
			expiresAt: DateTime.now().plus({ hours: EMAIL_CODE_VALIDITY_HOURS }).toJSDate(),
		});

		const recipient = { email: email.toString(), locale: user.locale, timeZone: user.timeZone };
		await mail.sendLater(new EmailCodeMail(recipient, user.name, code.value));
	}
}
