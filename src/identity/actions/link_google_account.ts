import { inject } from '@adonisjs/core';
import { I18n } from '@adonisjs/i18n';
import mail from '@adonisjs/mail/services/main';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { AccountAlert } from '#identity/events/account_alert';
import GoogleLinkMail from '#identity/mails/google_link_mail';
import { UserRepository } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

export interface GoogleAccountTakenError {
	type: 'google_account_taken';
}

export interface GoogleAlreadyLinkedError {
	type: 'google_already_linked';
}

type LinkGoogleAccountResult = Result<User, GoogleAccountTakenError | GoogleAlreadyLinkedError>;

/**
 * Both sides are signed in, so the two addresses may differ.
 */
@inject()
export class LinkGoogleAccount {
	static readonly validator = vine.create({
		googleId: vine.string(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly transactions: TransactionManager,
		private readonly i18n: I18n,
	) {}

	async execute(actor: User, input: InferInput<typeof LinkGoogleAccount.validator>): Promise<LinkGoogleAccountResult> {
		const { googleId } = await LinkGoogleAccount.validator.validate(input);

		const linked = await this.transactions.run(async (): Promise<LinkGoogleAccountResult> => {
			const user = await this.users.lockUserById(actor.getIdentifier());
			const owner = await this.users.findUserByGoogleId(googleId);

			if (owner && owner.id !== actor.id) {
				return err({ type: 'google_account_taken' });
			}

			if (user?.googleId) {
				return err({ type: 'google_already_linked' });
			}

			const updated = await this.users.updateGoogleId(actor.getIdentifier(), googleId);

			return ok(updated);
		});

		if (linked.ok) {
			await mail.sendLater(new GoogleLinkMail(linked.value.email, 'linked', new Date(), this.i18n));
			await AccountAlert.dispatch(linked.value, { type: 'google_linked' });
		}

		return linked;
	}
}
