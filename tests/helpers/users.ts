import app from '@adonisjs/core/services/app';
import { FinishWelcome } from '#identity/actions/finish_welcome';
import { RegisterUser } from '#identity/actions/register_user';
import { SignInWithGoogle } from '#identity/actions/sign_in_with_google';
import { EmailAddress } from '#identity/domain/email_address';
import { User } from '#identity/domain/user';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { db } from '#shared/services/db';
import { valueOf } from '#tests/helpers/results';
import type { Locale } from '#core/domain/locale';

export const TEST_PASSWORD = 'a-secure-password';

export function makeUser() {
	const email = valueOf(EmailAddress.create('ada@example.com'));

	return User.create({
		id: UserIdentifier.generate(),
		name: 'Ada Lovelace',
		email,
		passwordHash: 'hashed',
		googleId: null,
		emailVerifiedAt: new Date('2026-01-01T00:00:00Z'),
		avatar: 'lemon',
		locale: 'fr',
		timeZone: 'Europe/Paris',
		welcomedAt: new Date('2026-01-01T00:00:00Z'),
	});
}

/**
 * The account has gone through the welcome, or its pantry would lead there.
 */
export async function createUser(
	email: string,
	isEmailVerified = true,
	settings: { locale?: Locale; timeZone?: string } = {},
) {
	const registerUser = await app.container.make(RegisterUser);

	const result = await registerUser.execute(
		{ name: 'Ada Lovelace', email, password: TEST_PASSWORD, passwordConfirmation: TEST_PASSWORD, ...settings },
		{ isEmailVerified },
	);

	const user = valueOf(result);
	const finishWelcome = await app.container.make(FinishWelcome);
	await finishWelcome.execute(user);

	return user;
}

export async function createNewcomer(email: string) {
	const user = await createUser(email);
	await db.updateTable('users').set({ welcomed_at: null }).where('id', '=', user.id).execute();

	return user;
}

export async function createGoogleUser(email: string, googleId = 'google-ada') {
	const signInWithGoogle = await app.container.make(SignInWithGoogle);

	const result = await signInWithGoogle.execute({
		googleId,
		email,
		isEmailVerified: true,
		name: 'Ada',
	});

	return valueOf(result).user;
}

export function storedUser(email: string) {
	return db
		.selectFrom('users')
		.select([
			'id',
			'name',
			'email',
			'email_verified_at',
			'password',
			'google_id',
			'avatar',
			'locale',
			'time_zone',
			'welcomed_at',
		])
		.where('email', '=', email)
		.executeTakeFirst();
}
