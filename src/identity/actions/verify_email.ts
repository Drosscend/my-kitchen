import { inject } from '@adonisjs/core';
import mail from '@adonisjs/mail/services/main';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { EmailAddress } from '#identity/domain/email_address';
import { hashSecureToken, type InvalidTokenError } from '#identity/domain/secure_token';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { AccountAlert } from '#identity/events/account_alert';
import EmailChangedMail from '#identity/mails/email_changed_mail';
import { EmailVerificationTokenRepository } from '#identity/repositories/email_verification_token_repository';
import { PasswordResetTokenRepository } from '#identity/repositories/password_reset_token_repository';
import { UserRepository, type EmailAlreadyTakenError } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

/**
 * The link may be opened from a browser without a session.
 */
@inject()
export class VerifyEmail {
	static readonly validator = vine.create({
		token: vine.string(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly tokens: EmailVerificationTokenRepository,
		private readonly resetTokens: PasswordResetTokenRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		input: InferInput<typeof VerifyEmail.validator>,
	): Promise<Result<User, InvalidTokenError | EmailAlreadyTakenError>> {
		const validated = await VerifyEmail.validator.validate(input);
		const tokenHash = hashSecureToken(validated.token);

		const outcome = await this.transactions.run(async () => {
			const found = await this.tokens.findValid(tokenHash, new Date());

			if (!found) {
				return err({ type: 'invalid_token' as const });
			}

			const userId = UserIdentifier.fromString(found.userId);
			const previous = await this.users.lockUserById(userId);

			// The link may have ended while this waited for the lock.
			const token = await this.tokens.findValid(tokenHash, new Date());
			const email = token ? EmailAddress.create(token.email) : null;

			if (!previous || !email?.ok) {
				return err({ type: 'invalid_token' as const });
			}

			const owner = await this.users.findUserByEmail(email.value);

			if (owner && owner.id !== previous.id) {
				return err({ type: 'email_already_taken' as const });
			}

			const user = await this.users.markEmailVerified(userId, email.value, new Date());
			await this.tokens.deleteForUser(userId);

			// A reset link waits in the mailbox the account just left.
			if (previous.email !== user.email) {
				await this.resetTokens.deleteForUser(userId);

				await mail.sendLater(
					new EmailChangedMail(
						{ email: previous.email, locale: user.locale, timeZone: user.timeZone },
						user.email,
						new Date(),
					),
				);
			}

			return ok({ user, previousEmail: previous.email });
		});

		if (!outcome.ok) {
			return outcome;
		}

		const { user, previousEmail } = outcome.value;

		if (previousEmail !== user.email) {
			await AccountAlert.dispatch(user, { type: 'email_changed' });
		}

		return ok(user);
	}
}
