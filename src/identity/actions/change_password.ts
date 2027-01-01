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
import { SessionIdentifier } from '#identity/domain/session_identifier';
import { SessionRepository } from '#identity/repositories/session_repository';
import { UserRepository } from '#identity/repositories/user_repository';
import { PasswordWriter } from '#identity/services/password_writer';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type ChangePasswordResult = Result<User, InvalidCredentialsError>;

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
		sessionId: vine.string(),
	});

	constructor(
		private readonly users: UserRepository,
		private readonly sessions: SessionRepository,
		private readonly passwords: PasswordWriter,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof ChangePassword.validator>): Promise<ChangePasswordResult> {
		const { currentPassword, password, sessionId } = await ChangePassword.validator.validate(input);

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
			await this.sessions.deleteOthers(user.getIdentifier(), SessionIdentifier.fromString(sessionId));

			return ok(updated);
		});

		if (changed.ok) {
			await this.passwords.announce(changed.value);
		}

		return changed;
	}
}
