import { inject } from '@adonisjs/core';
import hash from '@adonisjs/core/services/hash';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '#identity/domain/password';
import { hashSecureToken, type InvalidTokenError } from '#identity/domain/secure_token';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { PasswordResetTokenRepository } from '#identity/repositories/password_reset_token_repository';
import { PasswordWriter } from '#identity/services/password_writer';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type ResetPasswordResult = Result<User, InvalidTokenError>;

@inject()
export class ResetPassword {
	static readonly validator = vine.create({
		token: vine.string().trim().minLength(1),
		password: vine
			.string()
			.minLength(PASSWORD_MIN_LENGTH)
			.maxLength(PASSWORD_MAX_LENGTH)
			.confirmed({ confirmationField: 'passwordConfirmation' }),
		passwordConfirmation: vine.string(),
	});

	constructor(
		private readonly tokens: PasswordResetTokenRepository,
		private readonly passwords: PasswordWriter,
		private readonly transactions: TransactionManager,
	) {}

	async execute(input: InferInput<typeof ResetPassword.validator>): Promise<ResetPasswordResult> {
		const validated = await ResetPassword.validator.validate(input);
		const tokenHash = hashSecureToken(validated.token);
		const passwordHash = await hash.make(validated.password);

		const result: ResetPasswordResult = await this.transactions.run(async () => {
			const token = await this.tokens.findValid(tokenHash, new Date());

			if (!token) {
				return err({ type: 'invalid_token' });
			}

			const user = await this.passwords.replace(UserIdentifier.fromString(token.userId), passwordHash);

			return ok(user);
		});

		if (result.ok) {
			await this.passwords.announce(result.value);
		}

		return result;
	}
}
