import emitter from '@adonisjs/core/services/emitter';
import { test } from '@japa/runner';
import { ok } from '#core/result';
import { RegisterUser } from '#identity/actions/register_user';
import { EmailAddress } from '#identity/domain/email_address';
import { User } from '#identity/domain/user';
import { AccountCreated } from '#identity/events/account_created';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { UserIdentifier } from '#identity/domain/user_identifier';
import type { UserRepository } from '#identity/repositories/user_repository';

interface CreateUserPayload {
	id: UserIdentifier;
	name: string;
	email: EmailAddress;
	passwordHash: string | null;
	googleId: string | null;
	emailVerifiedAt: Date | null;
}

test.group('RegisterUser', () => {
	test('normalizes user data before persistence and announces the account', async ({ assert, cleanup }) => {
		const events = emitter.fake([AccountCreated]);
		cleanup(() => emitter.restore());
		let receivedPayload: CreateUserPayload | undefined;

		// SAFETY: RegisterUser only calls `createUser` on its repository dependency.
		const users = {
			createUser(payload: CreateUserPayload) {
				receivedPayload = payload;

				return Promise.resolve(ok(User.create(payload)));
			},
		} as UserRepository;

		const registerUser = new RegisterUser(users, new TransactionManager());

		const result = await registerUser.execute({
			name: '  Ada Lovelace  ',
			email: '  ADA@EXAMPLE.COM  ',
			password: 'a-secure-password',
			isEmailVerified: false,
		});

		assert.isTrue(result.ok);
		assert.equal(receivedPayload?.name, 'Ada Lovelace');
		assert.equal(receivedPayload?.email.toString(), 'ada@example.com');
		assert.notEqual(receivedPayload?.passwordHash, 'a-secure-password');
		events.assertEmitted(AccountCreated);
	});
});
