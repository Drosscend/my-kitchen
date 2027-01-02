import { inject } from '@adonisjs/core';
import mail from '@adonisjs/mail/services/main';
import vine from '@vinejs/vine';
import { DateTime } from 'luxon';
import { appUrl } from '#config/app';
import { err, type Result } from '#core/result';
import { EmailAddress, MAX_EMAIL_LENGTH, type InvalidEmailAddressError } from '#identity/domain/email_address';
import { confirmCurrentPassword, type InvalidCredentialsError } from '#identity/domain/password';
import { generateSecureToken } from '#identity/domain/secure_token';
import { TokenIdentifier } from '#identity/domain/token_identifier';
import EmailChangeMail from '#identity/mails/email_change_mail';
import { EmailVerificationTokenRepository } from '#identity/repositories/email_verification_token_repository';
import { UserRepository, type EmailAlreadyTakenError } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

export interface SameEmailError {
	type: 'same_email';
}

type RequestEmailChangeError =
	| InvalidCredentialsError
	| InvalidEmailAddressError
	| SameEmailError
	| EmailAlreadyTakenError;

@inject()
export class RequestEmailChange {
	static readonly validator = vine.create({
		email: vine.string().trim().email().maxLength(MAX_EMAIL_LENGTH),
		password: vine.string().optional(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly tokens: EmailVerificationTokenRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof RequestEmailChange.validator>,
	): Promise<Result<EmailAddress, RequestEmailChangeError>> {
		const validated = await RequestEmailChange.validator.validate(input);
		const email = EmailAddress.create(validated.email);

		if (!email.ok) {
			return email;
		}

		return this.transactions.run(async (): Promise<Result<EmailAddress, RequestEmailChangeError>> => {
			const user = await this.users.lockUserById(actor.getIdentifier());

			if (!user) {
				return err({ type: 'invalid_credentials' });
			}

			const credentials = await confirmCurrentPassword(user, validated.password);

			if (!credentials.ok) {
				return credentials;
			}

			if (email.value.equals(user.emailAddress)) {
				return err({ type: 'same_email' });
			}

			const owner = await this.users.findUserByEmail(email.value);

			if (owner) {
				return err({ type: 'email_already_taken' });
			}

			const token = generateSecureToken();

			await this.tokens.replaceForUser({
				id: TokenIdentifier.generate(),
				userId: user.getIdentifier(),
				email: email.value,
				tokenHash: token.hash,
				expiresAt: DateTime.now().plus({ days: 1 }).toJSDate(),
			});

			const recipient = { email: email.value.toString(), locale: user.locale, timeZone: user.timeZone };
			await mail.sendLater(new EmailChangeMail(recipient, `${appUrl}/verify-email/${token.value}`, user.email));

			return email;
		});
	}
}
