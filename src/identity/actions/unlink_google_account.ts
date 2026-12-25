import { inject } from '@adonisjs/core';
import { I18n } from '@adonisjs/i18n';
import mail from '@adonisjs/mail/services/main';
import { err, ok, type Result } from '#core/result';
import { AccountAlert } from '#identity/events/account_alert';
import GoogleLinkMail from '#identity/mails/google_link_mail';
import { UserRepository } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

export interface PasswordRequiredError {
	type: 'password_required';
}

export interface GoogleNotLinkedError {
	type: 'google_not_linked';
}

type UnlinkGoogleAccountResult = Result<User, PasswordRequiredError | GoogleNotLinkedError>;

/**
 * An account without a password would lose its only way in.
 */
@inject()
export class UnlinkGoogleAccount {
	constructor(
		private readonly users: UserRepository,
		private readonly transactions: TransactionManager,
		private readonly i18n: I18n,
	) {}

	async execute(actor: User): Promise<UnlinkGoogleAccountResult> {
		const unlinked = await this.transactions.run(async (): Promise<UnlinkGoogleAccountResult> => {
			const user = await this.users.lockUserById(actor.getIdentifier());

			if (!user?.googleId) {
				return err({ type: 'google_not_linked' });
			}

			if (!user.hasPassword) {
				return err({ type: 'password_required' });
			}

			const updated = await this.users.updateGoogleId(user.getIdentifier(), null);

			return ok(updated);
		});

		if (unlinked.ok) {
			await mail.sendLater(new GoogleLinkMail(unlinked.value.email, 'unlinked', new Date(), this.i18n));
			await AccountAlert.dispatch(unlinked.value, { type: 'google_unlinked' });
		}

		return unlinked;
	}
}
