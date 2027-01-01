import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { ChangePassword } from '#identity/actions/change_password';
import { CloseOtherSessions } from '#identity/actions/close_other_sessions';
import { CloseSession } from '#identity/actions/close_session';
import { SignInWithPhoneCode } from '#identity/actions/sign_in_with_phone_code';
import PhoneSignedInMail from '#identity/mails/phone_signed_in_mail';
import { PhoneSignInCodeQuery } from '#identity/queries/phone_sign_in_code_query';
import { SignedInPhoneQuery } from '#identity/queries/signed_in_phone_query';
import { db } from '#shared/services/db';
import { queuedMessageOf } from '#tests/helpers/mail';
import { notificationsOf } from '#tests/helpers/notifications';
import { overlap } from '#tests/helpers/overlap';
import { openComputer, SAFARI_ON_IPHONE, showPhoneCode } from '#tests/helpers/phone_codes';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { createUser, TEST_PASSWORD } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';
import type { FakeMailer } from '@adonisjs/mail';

const REFUSED = { ok: false, error: { type: 'invalid_token' } };

async function signIn(token: string, phone?: { user: User; sessionId: string }) {
	const action = await app.container.make(SignInWithPhoneCode);

	return action.execute(phone?.user, { token, userAgent: SAFARI_ON_IPHONE, sessionId: phone?.sessionId });
}

async function ownerOf(token: string) {
	const query = await app.container.make(PhoneSignInCodeQuery);

	return query.execute(token);
}

async function signedInPhone(user: User) {
	const query = await app.container.make(SignedInPhoneQuery);

	return query.execute(user);
}

function sessionsOf(user: User) {
	return db.selectFrom('sessions').select(['id', 'system']).where('user_id', '=', user.id).execute();
}

test.group('Phone sign-in', (group) => {
	let mailer: FakeMailer;

	group.each.setup(async () => {
		await resetState();
		mailer = mail.fake();

		return () => mail.restore();
	});

	test('signs the phone in, and tells the computer and the account', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const computer = await openComputer(ada);
		const token = await showPhoneCode(ada, computer);

		const before = await signedInPhone(ada);
		const result = await signIn(token);

		const { user, sessionId, isNewSession } = valueOf(result);

		const after = await signedInPhone(ada);
		const sessions = await sessionsOf(ada);
		const notifications = await notificationsOf(ada);
		const message = await queuedMessageOf(mailer, PhoneSignedInMail);
		assert.isNull(before);
		assert.equal(user.id, ada.id);
		assert.isTrue(isNewSession);
		assert.deepEqual(after, { browser: 'Safari', system: 'iPhone' });
		assert.sameDeepMembers(sessions, [
			{ id: computer, system: 'Windows' },
			{ id: sessionId, system: 'iPhone' },
		]);
		assert.containSubset(notifications, [{ title: 'Téléphone connecté : Safari sur iPhone', url: '/account/devices' }]);
		message.assertTo('ada@example.com');
		message.assertHtmlIncludes('Safari sur iPhone');
	});

	test('tells whose account a code leads to, as often as it is opened', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const computer = await openComputer(ada);
		const token = await showPhoneCode(ada, computer);

		const first = await ownerOf(token);
		const second = await ownerOf(token);
		const result = await signIn(token);

		const used = await ownerOf(token);
		assert.deepEqual(first, { userId: ada.id, name: 'Ada Lovelace', avatar: ada.avatar });
		assert.deepEqual(second, first);
		assert.isTrue(result.ok);
		assert.isNull(used);
	});

	test('keeps no code in clear', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const computer = await openComputer(ada);
		const token = await showPhoneCode(ada, computer);

		const stored = await db.selectFrom('phone_sign_in_codes').selectAll().executeTakeFirstOrThrow();

		assert.notInclude(JSON.stringify(stored), token);
	});

	test('refuses an unknown, an expired and a replaced code', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const computer = await openComputer(ada);
		const replaced = await showPhoneCode(ada, computer);
		const expired = await showPhoneCode(ada, computer);

		const unknownResult = await signIn('nope');
		const replacedResult = await signIn(replaced);
		await db
			.updateTable('phone_sign_in_codes')
			.set({ expires_at: new Date(Date.now() - 1000) })
			.execute();
		const expiredResult = await signIn(expired);

		const owner = await ownerOf(expired);
		const sessions = await sessionsOf(ada);
		assert.deepEqual([unknownResult, replacedResult, expiredResult], [REFUSED, REFUSED, REFUSED]);
		assert.isNull(owner);
		assert.lengthOf(sessions, 1);
		mailer.mails.assertQueuedCount(PhoneSignedInMail, 0);
	});

	test('signs in one of two phones that confirm at the same time', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const computer = await openComputer(ada);
		const token = await showPhoneCode(ada, computer);

		const second = await overlap(
			() => signIn(token),
			() => signIn(token),
		);

		const sessions = await sessionsOf(ada);
		assert.deepEqual(second, REFUSED);
		assert.lengthOf(sessions, 2);
	});

	test('does not serve again once the phone is signed out', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const computer = await openComputer(ada);
		const token = await showPhoneCode(ada, computer);
		const first = await signIn(token);
		const { sessionId } = valueOf(first);
		await db.deleteFrom('sessions').where('id', '=', sessionId).execute();

		const again = await signIn(token);

		assert.deepEqual(again, REFUSED);
	});

	test('refuses a code confirmed while the password is changed', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const sessionId = await openComputer(ada);
		const token = await showPhoneCode(ada, sessionId);
		const changePassword = await app.container.make(ChangePassword);

		const result = await overlap(
			() =>
				changePassword.execute(ada, {
					currentPassword: TEST_PASSWORD,
					password: 'a-new-password',
					passwordConfirmation: 'a-new-password',
					sessionId,
				}),
			() => signIn(token),
		);

		assert.deepEqual(result, REFUSED);
	});

	test('refuses a code once a device of the account is signed out', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const computer = await openComputer(ada);
		const closeSession = await app.container.make(CloseSession);
		const closeOtherSessions = await app.container.make(CloseOtherSessions);

		const tablet = await openComputer(ada);
		const first = await showPhoneCode(ada, computer);
		await closeSession.execute(ada, { sessionId: tablet });
		const afterOne = await signIn(first);
		const second = await showPhoneCode(ada, computer);
		await closeOtherSessions.execute(ada, { sessionId: computer });
		const afterOthers = await signIn(second);

		assert.deepEqual([afterOne, afterOthers], [REFUSED, REFUSED]);
	});

	test('shows no valid code on a computer being signed out', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const computer = await openComputer(ada);
		const closeSession = await app.container.make(CloseSession);

		const token = await overlap(
			() => closeSession.execute(ada, { sessionId: computer }),
			() => showPhoneCode(ada, computer),
		);

		const result = await signIn(token);
		assert.deepEqual(result, REFUSED);
	});

	test('keeps the session of a phone already signed in to the account, and mails nothing', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const sessionId = await openComputer(ada);
		const token = await showPhoneCode(ada, sessionId);

		const result = await signIn(token, { user: ada, sessionId });

		const sessions = await sessionsOf(ada);
		const phone = await signedInPhone(ada);
		const notifications = await notificationsOf(ada);
		assert.containsSubset(valueOf(result), { sessionId, isNewSession: false });
		assert.lengthOf(sessions, 1);
		assert.isNotNull(phone);
		assert.lengthOf(notifications, 0);
		mailer.mails.assertQueuedCount(PhoneSignedInMail, 0);
	});

	test('closes the session of another account on the phone', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const computer = await openComputer(ada);
		const grace = await createUser('grace@example.com');
		const onPhone = await openComputer(grace);
		const elsewhere = await openComputer(grace);
		const token = await showPhoneCode(ada, computer);

		await signIn(token, { user: grace, sessionId: onPhone });

		const sessionsOfGrace = await sessionsOf(grace);
		const sessionsOfAda = await sessionsOf(ada);
		assert.deepEqual(
			sessionsOfGrace.map(({ id }) => id),
			[elsewhere],
		);
		assert.lengthOf(sessionsOfAda, 2);
	});

	test('leaves the phone to its account when the code is refused', async ({ assert }) => {
		const grace = await createUser('grace@example.com');
		const sessionId = await openComputer(grace);

		await signIn('nope', { user: grace, sessionId });

		const sessions = await sessionsOf(grace);
		assert.lengthOf(sessions, 1);
	});
});
