import { inject } from '@adonisjs/core';
import hash from '@adonisjs/core/services/hash';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import {
	confirmCurrentPassword,
	PASSWORD_MAX_LENGTH,
	PASSWORD_MIN_LENGTH,
	type InvalidCredentialsError,
} from '#identity/domain/password';
import { UserRepository } from '#identity/repositories/user_repository';
import { PasswordWriter } from '#identity/services/password_writer';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type ChangePasswordResult = Result<User, InvalidCredentialsError>;

/**
 * An account created through Google sets its first password without a
 * current one.
 */
@inject()
export class ChangePassword {
	static readonly validator = vine.create({
		currentPassword: vine.string().optional(),
		password: vine
			.string()
			.minLength(PASSWORD_MIN_LENGTH)
			.maxLength(PASSWORD_MAX_LENGTH)
			.confirmed({ confirmationField: 'passwordConfirmation' }),
		passwordConfirmation: vine.string(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly passwords: PasswordWriter,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof ChangePassword.validator>): Promise<ChangePasswordResult> {
		const { currentPassword, password } = await ChangePassword.validator.validate(input);

		const changed = await this.transactions.run(async (): Promise<ChangePasswordResult> => {
			const user = await this.users.lockUserById(actor.getIdentifier());

			if (!user) {
				return err({ type: 'invalid_credentials' });
			}

			const credentials = await confirmCurrentPassword(user, currentPassword);

			if (!credentials.ok) {
				return credentials;
			}

			const passwordHash = await hash.make(password);

			const updated = await this.passwords.replace(user.getIdentifier(), passwordHash);

			return ok(updated);
		});

		if (changed.ok) {
			await this.passwords.announce(changed.value);
		}

		return changed;
	}
}
