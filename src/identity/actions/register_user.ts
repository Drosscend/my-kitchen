import { inject } from '@adonisjs/core';
import hash from '@adonisjs/core/services/hash';
import mail from '@adonisjs/mail/services/main';
import vine from '@vinejs/vine';
import { defaultLocale, locales } from '#core/domain/locale';
import { defaultTimeZone, knownTimeZone } from '#core/domain/time_zone';
import { ok, type Result } from '#core/result';
import { EmailAddress, MAX_EMAIL_LENGTH, type InvalidEmailAddressError } from '#identity/domain/email_address';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '#identity/domain/password';
import { MAX_NAME_LENGTH, validateFirstName, type InvalidFirstNameError, type User } from '#identity/domain/user';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { AccountCreated } from '#identity/events/account_created';
import { UserRepository, type EmailAlreadyTakenError } from '#identity/repositories/user_repository';
import { EmailVerificationLink } from '#identity/services/email_verification_link';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { InferInput } from '@vinejs/vine/types';

export type RegisterUserError = EmailAlreadyTakenError | InvalidEmailAddressError | InvalidFirstNameError;

@inject()
export class RegisterUser {
	static readonly validator = vine.create({
		name: vine.string().trim().maxLength(MAX_NAME_LENGTH),
		email: vine.string().trim().email().maxLength(MAX_EMAIL_LENGTH),
		password: vine
			.string()
			.minLength(PASSWORD_MIN_LENGTH)
			.maxLength(PASSWORD_MAX_LENGTH)
			.confirmed({ confirmationField: 'passwordConfirmation' }),
		passwordConfirmation: vine.string(),
		locale: vine.enum(locales).optional(),
		timeZone: vine.string().transform(knownTimeZone).optional(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly verificationLink: EmailVerificationLink,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		input: InferInput<typeof RegisterUser.validator>,
		{ isEmailVerified }: { isEmailVerified: boolean } = { isEmailVerified: false },
	): Promise<Result<User, RegisterUserError>> {
		const validated = await RegisterUser.validator.validate(input);
		const name = validateFirstName(validated.name);

		if (!name.ok) {
			return name;
		}

		const email = EmailAddress.create(validated.email);

		if (!email.ok) {
			return email;
		}

		const passwordHash = await hash.make(validated.password);

		const registered = await this.transactions.run(async () => {
			const created = await this.users.createUser({
				id: UserIdentifier.generate(),
				name: name.value,
				email: email.value,
				passwordHash,
				googleId: null,
				emailVerifiedAt: isEmailVerified ? new Date() : null,
				locale: validated.locale ?? defaultLocale,
				timeZone: validated.timeZone ?? defaultTimeZone,
			});

			if (!created.ok) {
				return created;
			}

			await AccountCreated.dispatch(created.value);
			const verificationMail = isEmailVerified ? null : await this.verificationLink.issue(created.value);

			return ok({ user: created.value, verificationMail });
		});

		if (!registered.ok) {
			return registered;
		}

		const { user, verificationMail } = registered.value;

		if (verificationMail) {
			await mail.sendLater(verificationMail);
		}

		return ok(user);
	}
}
