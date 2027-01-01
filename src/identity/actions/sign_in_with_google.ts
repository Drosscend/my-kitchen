import { inject } from '@adonisjs/core';
import mail from '@adonisjs/mail/services/main';
import vine from '@vinejs/vine';
import { randomAvatar } from '#core/domain/avatar';
import { defaultLocale, locales } from '#core/domain/locale';
import { defaultTimeZone, knownTimeZone } from '#core/domain/time_zone';
import { err, ok, type Result } from '#core/result';
import { EmailAddress, type InvalidEmailAddressError } from '#identity/domain/email_address';
import { guessFirstName, validateFirstName, type User } from '#identity/domain/user';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { AccountAlert } from '#identity/events/account_alert';
import { AccountCreated } from '#identity/events/account_created';
import GoogleLinkMail from '#identity/mails/google_link_mail';
import { UserRepository, type EmailAlreadyTakenError } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { InferInput } from '@vinejs/vine/types';

interface GoogleEmailUnverifiedError {
	type: 'google_email_unverified';
}

/**
 * An unconfirmed account may have been opened by someone else with this address: linking it would hand them a way into
 * the account of the Google user.
 */
interface AccountEmailUnverifiedError {
	type: 'account_email_unverified';
}

export type SignInWithGoogleError =
	| GoogleEmailUnverifiedError
	| AccountEmailUnverifiedError
	| InvalidEmailAddressError
	| EmailAlreadyTakenError;

type SignInWithGoogleResult = Result<{ user: User; isNewAccount: boolean; isNewLink: boolean }, SignInWithGoogleError>;

@inject()
export class SignInWithGoogle {
	static readonly validator = vine.create({
		googleId: vine.string(),
		email: vine.string(),
		isEmailVerified: vine.boolean({ strict: true }),
		name: vine.string().nullable(),
		locale: vine.enum(locales).optional(),
		timeZone: vine.string().transform(knownTimeZone).optional(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(input: InferInput<typeof SignInWithGoogle.validator>): Promise<SignInWithGoogleResult> {
		const profile = await SignInWithGoogle.validator.validate(input);

		const signedIn = await this.transactions.run(async (): Promise<SignInWithGoogleResult> => {
			const linked = await this.users.findUserByGoogleId(profile.googleId);

			if (linked) {
				return ok({ user: linked, isNewAccount: false, isNewLink: false });
			}

			if (!profile.isEmailVerified) {
				return err({ type: 'google_email_unverified' });
			}

			const email = EmailAddress.create(profile.email);

			if (!email.ok) {
				return email;
			}

			const existing = await this.users.lockUserByEmail(email.value);

			if (!existing) {
				const name = validateFirstName(profile.name ?? '');

				const created = await this.users.createUser({
					id: UserIdentifier.generate(),
					name: name.ok ? name.value : guessFirstName(email.value),
					email: email.value,
					passwordHash: null,
					googleId: profile.googleId,
					emailVerifiedAt: new Date(),
					avatar: randomAvatar(),
					locale: profile.locale ?? defaultLocale,
					timeZone: profile.timeZone ?? defaultTimeZone,
				});

				if (!created.ok) {
					return created;
				}

				await AccountCreated.dispatch(created.value);

				return ok({ user: created.value, isNewAccount: true, isNewLink: false });
			}

			if (!existing.isEmailVerified) {
				return err({ type: 'account_email_unverified' });
			}

			/**
			 * The account already belongs to another Google account, which used to carry this address.
			 */
			if (existing.googleId !== null && existing.googleId !== profile.googleId) {
				return err({ type: 'email_already_taken' });
			}

			const user = await this.users.updateGoogleId(existing.getIdentifier(), profile.googleId);
			await mail.sendLater(new GoogleLinkMail(user, 'linked', new Date()));

			return ok({ user, isNewAccount: false, isNewLink: true });
		});

		if (signedIn.ok && signedIn.value.isNewLink) {
			await AccountAlert.dispatch(signedIn.value.user, { type: 'google_linked' });
		}

		return signedIn;
	}
}
