import { inject } from '@adonisjs/core';
import mail from '@adonisjs/mail/services/main';
import { err, ok, type Result } from '#core/result';
import { UserRepository } from '#identity/repositories/user_repository';
import { EmailVerificationLink } from '#identity/services/email_verification_link';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

type SendEmailVerificationResult = Result<void, { type: 'email_already_verified' }>;

@inject()
export class SendEmailVerification {
	constructor(
		private readonly users: UserRepository,
		private readonly verificationLink: EmailVerificationLink,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User): Promise<SendEmailVerificationResult> {
		return this.transactions.run(async (): Promise<SendEmailVerificationResult> => {
			const user = await this.users.lockUserById(actor.getIdentifier());

			if (!user || user.isEmailVerified) {
				return err({ type: 'email_already_verified' });
			}

			const verificationMail = await this.verificationLink.issue(user);
			await mail.sendLater(verificationMail);

			return ok(undefined);
		});
	}
}
