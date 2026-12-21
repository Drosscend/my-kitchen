import { inject } from '@adonisjs/core';
import hash from '@adonisjs/core/services/hash';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { EmailAddress, MAX_EMAIL_LENGTH } from '#identity/domain/email_address';
import {
	PASSWORD_MAX_LENGTH,
	PASSWORD_MIN_LENGTH,
	verifyPassword,
	type InvalidCredentialsError,
} from '#identity/domain/password';
import { UserRepository } from '#identity/repositories/user_repository';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

@inject()
export class VerifyUserCredentials {
	static readonly validator = vine.create({
		email: vine.string().trim().email().maxLength(MAX_EMAIL_LENGTH),
		password: vine.string().minLength(PASSWORD_MIN_LENGTH).maxLength(PASSWORD_MAX_LENGTH),
	});

	constructor(private readonly users: UserRepository) {}

	async execute(
		input: InferInput<typeof VerifyUserCredentials.validator>,
	): Promise<Result<User, InvalidCredentialsError>> {
		const validated = await VerifyUserCredentials.validator.validate(input);
		const email = EmailAddress.create(validated.email);
		const user = email.ok ? await this.users.findUserByEmail(email.value) : null;

		/**
		 * An account created through Google has no password to match: it
		 * answers like an unknown address, after the same hashing work.
		 */
		if (!user?.passwordHash) {
			await hash.make('invalid-password');

			return err({ type: 'invalid_credentials' });
		}

		const credentials = await verifyPassword(user.passwordHash, validated.password);

		return credentials.ok ? ok(user) : credentials;
	}
}
