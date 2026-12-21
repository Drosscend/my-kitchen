import { inject } from '@adonisjs/core';
import mail from '@adonisjs/mail/services/main';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { EmailAddress, MAX_EMAIL_LENGTH, type InvalidEmailAddressError } from '#identity/domain/email_address';
import { confirmCurrentPassword, type InvalidCredentialsError } from '#identity/domain/password';
import { UserRepository, type EmailAlreadyTakenError } from '#identity/repositories/user_repository';
import { EmailVerificationLink } from '#identity/services/email_verification_link';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { BaseMail } from '@adonisjs/mail';
import type { InferInput } from '@vinejs/vine/types';

export interface SameEmailError {
	type: 'same_email';
}

type RequestEmailChangeError =
	| InvalidCredentialsError
	| InvalidEmailAddressError
	| SameEmailError
	| EmailAlreadyTakenError;

/**
 * The address only changes once the link mailed to it is confirmed.
 */
@inject()
export class RequestEmailChange {
	/**
	 * The password is required once the account has one.
	 */
	static readonly validator = vine.create({
		email: vine.string().trim().email().maxLength(MAX_EMAIL_LENGTH),
		password: vine.string().optional(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly verificationLink: EmailVerificationLink,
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

		const requested = await this.transactions.run(async (): Promise<Result<BaseMail, RequestEmailChangeError>> => {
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

			const verificationMail = await this.verificationLink.issue(user, email.value);

			return ok(verificationMail);
		});

		if (!requested.ok) {
			return requested;
		}

		await mail.sendLater(requested.value);

		return email;
	}
}
