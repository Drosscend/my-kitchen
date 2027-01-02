import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { EmailAddress, MAX_EMAIL_LENGTH, type InvalidEmailAddressError } from '#identity/domain/email_address';
import { UserRepository, type EmailAlreadyTakenError } from '#identity/repositories/user_repository';
import { EmailCodeSender } from '#identity/services/email_code_sender';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

interface EmailAlreadyVerifiedError {
	type: 'email_already_verified';
}

type SendEmailCodeResult = Result<void, EmailAlreadyVerifiedError | InvalidEmailAddressError | EmailAlreadyTakenError>;

/**
 * Sends the code again, or to another address when the one of the sign-up was mistyped. The account takes that address
 * once its code is entered.
 */
@inject()
export class SendEmailCode {
	static readonly validator = vine.create({
		email: vine.string().trim().email().maxLength(MAX_EMAIL_LENGTH),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly codes: EmailCodeSender,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof SendEmailCode.validator>): Promise<SendEmailCodeResult> {
		const validated = await SendEmailCode.validator.validate(input);
		const email = EmailAddress.create(validated.email);

		if (!email.ok) {
			return email;
		}

		return this.transactions.run(async (): Promise<SendEmailCodeResult> => {
			const user = await this.users.lockUserById(actor.getIdentifier());

			if (!user || user.isEmailVerified) {
				return err({ type: 'email_already_verified' });
			}

			const owner = await this.users.findUserByEmail(email.value);

			if (owner && owner.id !== user.id) {
				return err({ type: 'email_already_taken' });
			}

			await this.codes.send(user, email.value);

			return ok(undefined);
		});
	}
}
