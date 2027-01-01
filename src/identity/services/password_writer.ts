import { inject } from '@adonisjs/core';
import mail from '@adonisjs/mail/services/main';
import { AccountAlert } from '#identity/events/account_alert';
import PasswordChangedMail from '#identity/mails/password_changed_mail';
import { EmailVerificationTokenRepository } from '#identity/repositories/email_verification_token_repository';
import { PasswordResetTokenRepository } from '#identity/repositories/password_reset_token_repository';
import { PhoneSignInCodeRepository } from '#identity/repositories/phone_sign_in_code_repository';
import { UserRepository } from '#identity/repositories/user_repository';
import type { User } from '#identity/domain/user';
import type { UserIdentifier } from '#identity/domain/user_identifier';

/**
 * A reset link or an address change requested before must not undo a new password, nor a phone code outlive it.
 */
@inject()
export class PasswordWriter {
	constructor(
		private readonly users: UserRepository,
		private readonly resetTokens: PasswordResetTokenRepository,
		private readonly verificationTokens: EmailVerificationTokenRepository,
		private readonly phoneCodes: PhoneSignInCodeRepository,
	) {}

	async replace(userId: UserIdentifier, passwordHash: string) {
		const user = await this.users.updatePassword(userId, passwordHash);
		await this.resetTokens.deleteForUser(userId);
		await this.verificationTokens.deleteAddressChangesForUser(userId, user.emailAddress);
		await this.phoneCodes.deleteForUser(userId);
		await mail.sendLater(new PasswordChangedMail(user, new Date()));

		return user;
	}

	async announce(user: User) {
		await AccountAlert.dispatch(user, { type: 'password_changed' });
	}
}
