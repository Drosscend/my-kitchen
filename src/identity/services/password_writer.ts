import { inject } from '@adonisjs/core';
import { I18n } from '@adonisjs/i18n';
import mail from '@adonisjs/mail/services/main';
import { AccountAlert } from '#identity/events/account_alert';
import PasswordChangedMail from '#identity/mails/password_changed_mail';
import { EmailVerificationTokenRepository } from '#identity/repositories/email_verification_token_repository';
import { PasswordResetTokenRepository } from '#identity/repositories/password_reset_token_repository';
import { UserRepository } from '#identity/repositories/user_repository';
import type { User } from '#identity/domain/user';
import type { UserIdentifier } from '#identity/domain/user_identifier';

/**
 * A reset link or an address change requested before must not undo a new password.
 */
@inject()
export class PasswordWriter {
	constructor(
		private readonly users: UserRepository,
		private readonly resetTokens: PasswordResetTokenRepository,
		private readonly verificationTokens: EmailVerificationTokenRepository,
		private readonly i18n: I18n,
	) {}

	async replace(userId: UserIdentifier, passwordHash: string) {
		const user = await this.users.updatePassword(userId, passwordHash);
		await this.resetTokens.deleteForUser(userId);
		await this.verificationTokens.deleteAddressChangesForUser(userId, user.emailAddress);

		return user;
	}

	async announce(user: User) {
		await mail.sendLater(new PasswordChangedMail(user.email, new Date(), this.i18n));
		await AccountAlert.dispatch(user, { type: 'password_changed' });
	}
}
