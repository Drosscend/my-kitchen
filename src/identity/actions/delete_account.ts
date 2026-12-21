import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { EmailAddress } from '#identity/domain/email_address';
import { verifyPassword, type InvalidCredentialsError } from '#identity/domain/password';
import { AccountDeleted } from '#identity/events/account_deleted';
import { UserRepository } from '#identity/repositories/user_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { Infer, InferInput } from '@vinejs/vine/types';

export interface EmailMismatchError {
	type: 'email_mismatch';
}

type DeleteAccountResult = Result<void, InvalidCredentialsError | EmailMismatchError>;

/**
 * What the account owns alone hangs off the users row through cascading
 * foreign keys; the households it leaves empty go with it.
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
	});

	constructor(
		private readonly users: UserRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof DeleteAccount.validator>): Promise<DeleteAccountResult> {
		const validated = await DeleteAccount.validator.validate(input);

		return this.transactions.run(async (): Promise<DeleteAccountResult> => {
			const user = await this.users.lockUserById(actor.getIdentifier());

			if (!user) {
				return ok(undefined);
			}

			const confirmation = await this.#confirm(user, validated);

			if (!confirmation.ok) {
				return confirmation;
			}

			await AccountDeleted.dispatch(user);
			await this.users.deleteUser(user.getIdentifier());

			return ok(undefined);
		});
	}

	async #confirm(user: User, { password, email }: Infer<typeof DeleteAccount.validator>): Promise<DeleteAccountResult> {
		if (user.passwordHash !== null) {
			return verifyPassword(user.passwordHash, password ?? '');
		}

		const typed = EmailAddress.create(email ?? '');

		return typed.ok && typed.value.equals(user.emailAddress) ? ok(undefined) : err({ type: 'email_mismatch' });
	}
}
