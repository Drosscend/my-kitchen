import { inject } from '@adonisjs/core';
import mail from '@adonisjs/mail/services/main';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { DEPARTURE_REASONS, type DepartureReason } from '#identity/domain/departure_reason';
import { EmailAddress } from '#identity/domain/email_address';
import { verifyPassword, type InvalidCredentialsError } from '#identity/domain/password';
import { AccountDeleted } from '#identity/events/account_deleted';
import DepartureMail from '#identity/mails/departure_mail';
import { UserRepository } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { Infer, InferInput } from '@vinejs/vine/types';

export interface EmailMismatchError {
	type: 'email_mismatch';
}

type DeleteAccountError = InvalidCredentialsError | EmailMismatchError;

/**
 * What the account owns alone hangs off the users row through cascading
 * foreign keys; the households it leaves empty go with it. The reason its
 * owner may give is mailed to the publisher and stored nowhere.
 */
@inject()
export class DeleteAccount {
	/**
	 * An account with a password confirms with it. An account created
	 * through Google has none, so its owner types the account address
	 * instead.
	 */
	static readonly validator = vine.create({
		password: vine.string().optional(),
		email: vine.string().optional(),
		// SAFETY: DEPARTURE_REASONS is an object literal, so its runtime keys are exactly its key type.
		reason: vine.enum(Object.keys(DEPARTURE_REASONS) as DepartureReason[]).optional(),
		comment: vine.string().trim().maxLength(1000).optional(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof DeleteAccount.validator>,
	): Promise<Result<void, DeleteAccountError>> {
		const validated = await DeleteAccount.validator.validate(input);

		const deleted = await this.transactions.run(async (): Promise<Result<Date | null, DeleteAccountError>> => {
			const user = await this.users.lockUserById(actor.getIdentifier());

			if (!user) {
				return ok(null);
			}

			const confirmation = await this.#confirm(user, validated);

			if (!confirmation.ok) {
				return confirmation;
			}

			await AccountDeleted.dispatch(user);
			const createdAt = await this.users.deleteUser(user.getIdentifier());

			return ok(createdAt);
		});

		if (!deleted.ok) {
			return deleted;
		}

		const createdAt = deleted.value;
		const { reason, comment } = validated;

		if (createdAt && reason) {
			await mail.sendLater(new DepartureMail({ reason, comment, createdAt, deletedAt: new Date() }));
		}

		return ok(undefined);
	}

	async #confirm(
		user: User,
		{ password, email }: Infer<typeof DeleteAccount.validator>,
	): Promise<Result<void, DeleteAccountError>> {
		if (user.passwordHash !== null) {
			return verifyPassword(user.passwordHash, password ?? '');
		}

		const typed = EmailAddress.create(email ?? '');

		return typed.ok && typed.value.equals(user.emailAddress) ? ok(undefined) : err({ type: 'email_mismatch' });
	}
}
