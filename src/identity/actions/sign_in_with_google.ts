import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { EmailAddress, type InvalidEmailAddressError } from '#identity/domain/email_address';
import { guessFirstName, validateFirstName, type User } from '#identity/domain/user';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { AccountCreated } from '#identity/events/account_created';
import { UserRepository, type EmailAlreadyTakenError } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { InferInput } from '@vinejs/vine/types';

interface GoogleEmailUnverifiedError {
	type: 'google_email_unverified';
}

/**
 * An unconfirmed account may have been opened by someone else with this
 * address: linking it would hand them a way into the Google user's account.
 */
interface AccountEmailUnverifiedError {
	type: 'account_email_unverified';
}

export type SignInWithGoogleError =
	| GoogleEmailUnverifiedError
	| AccountEmailUnverifiedError
	| InvalidEmailAddressError
	| EmailAlreadyTakenError;

type SignInWithGoogleResult = Result<{ user: User; isNewAccount: boolean }, SignInWithGoogleError>;

/**
 * Finds the account of a Google user by its Google subject, else links
 * the account holding the same confirmed address, else creates one
 * without a password. The address of a new account counts as confirmed:
 * Google already verified it.
 */
@inject()
export class SignInWithGoogle {
	/**
	 * The profile Google returns once the user consented.
	 */
	static readonly validator = vine.create({
		googleId: vine.string(),
		email: vine.string(),
		isEmailVerified: vine.boolean({ strict: true }),
		name: vine.string().nullable(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(input: InferInput<typeof SignInWithGoogle.validator>): Promise<SignInWithGoogleResult> {
		const profile = await SignInWithGoogle.validator.validate(input);

		return this.transactions.run(async (): Promise<SignInWithGoogleResult> => {
			const linked = await this.users.findUserByGoogleId(profile.googleId);

			if (linked) {
				return ok({ user: linked, isNewAccount: false });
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
				});

				if (!created.ok) {
					return created;
				}

				await AccountCreated.dispatch(created.value);

				return ok({ user: created.value, isNewAccount: true });
			}

			if (!existing.isEmailVerified) {
				return err({ type: 'account_email_unverified' });
			}

			/**
			 * The account already belongs to another Google account, one that
			 * used to carry this address.
			 */
			if (existing.googleId !== null && existing.googleId !== profile.googleId) {
				return err({ type: 'email_already_taken' });
			}

			return ok({
				user: await this.users.linkGoogleAccount(existing.getIdentifier(), profile.googleId),
				isNewAccount: false,
			});
		});
	}
}
