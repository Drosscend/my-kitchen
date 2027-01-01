import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { ChangePassword } from '#identity/actions/change_password';
import { CloseSession } from '#identity/actions/close_session';
import { DeleteUnusedSessions } from '#identity/actions/delete_unused_sessions';
import { OpenSession } from '#identity/actions/open_session';
import { ResumeSession } from '#identity/actions/resume_session';
import { deviceOf } from '#identity/domain/device';
import { db } from '#shared/services/db';
import { overlap } from '#tests/helpers/overlap';
import { CHROME_ON_WINDOWS } from '#tests/helpers/push';
import { resetState } from '#tests/helpers/state';
import { createUser, TEST_PASSWORD } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

async function openSession(user: User) {
	const action = await app.container.make(OpenSession);

	return action.execute(user, { userAgent: CHROME_ON_WINDOWS });
}

async function resumeSession(sessionId: string) {
	const action = await app.container.make(ResumeSession);

	return action.execute({ sessionId });
}

async function leaveUnusedFor(sessionId: string, milliseconds: number) {
	const lastUsedAt = new Date(Date.now() - milliseconds);
	await db.updateTable('sessions').set({ last_used_at: lastUsedAt }).where('id', '=', sessionId).execute();

	return lastUsedAt;
}

function storedSession(sessionId: string) {
	return db.selectFrom('sessions').selectAll().where('id', '=', sessionId).executeTakeFirst();
}

test.group('Sessions', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('names a device from its user agent', ({ assert }) => {
		assert.deepEqual(deviceOf(CHROME_ON_WINDOWS), { browser: 'Chrome', system: 'Windows' });
		assert.deepEqual(
			deviceOf(
				'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
			),
			{ browser: 'Safari', system: 'iPhone' },
		);
		assert.deepEqual(
			deviceOf(
				'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0',
			),
			{ browser: 'Edge', system: 'Windows' },
		);
		assert.deepEqual(deviceOf(''), { browser: null, system: null });
	});

	test('opens a session under the browser and the system of the device', async ({ assert }) => {
		const ada = await createUser('ada@example.com');

		const sessionId = await openSession(ada);

		const session = await storedSession(sessionId);
		const resumed = await resumeSession(sessionId);
		assert.containsSubset(session, { user_id: ada.id, browser: 'Chrome', system: 'Windows' });
		assert.equal(resumed?.id, ada.id);
	});

	test('resumes nothing from an unknown identifier', async ({ assert }) => {
		const resumed = await resumeSession('unknown');

		assert.isNull(resumed);
	});

	test('records the last use once an hour', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const recent = await openSession(ada);
		const older = await openSession(ada);
		const recentUse = await leaveUnusedFor(recent, 50 * MINUTE);
		const olderUse = await leaveUnusedFor(older, 70 * MINUTE);

		await resumeSession(recent);
		await resumeSession(older);

		const recentSession = await storedSession(recent);
		const olderSession = await storedSession(older);
		assert.deepEqual(recentSession?.last_used_at, recentUse);
		assert.isAbove(Number(olderSession?.last_used_at), Number(olderUse));
	});

	test('ends a session unused for thirty days, and deletes it at night', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const expired = await openSession(ada);
		const valid = await openSession(ada);
		await leaveUnusedFor(expired, 30 * DAY + MINUTE);
		await leaveUnusedFor(valid, 30 * DAY - MINUTE);

		const resumed = await resumeSession(expired);
		const deleteUnusedSessions = await app.container.make(DeleteUnusedSessions);
		await deleteUnusedSessions.execute();

		const expiredSession = await storedSession(expired);
		const validSession = await storedSession(valid);
		assert.isNull(resumed);
		assert.isUndefined(expiredSession);
		assert.isDefined(validSession);
	});

	test('closes a session of the account only', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const grace = await createUser('grace@example.com');
		const sessionId = await openSession(ada);
		const closeSession = await app.container.make(CloseSession);

		await closeSession.execute(grace, { sessionId });
		const afterStranger = await resumeSession(sessionId);
		await closeSession.execute(ada, { sessionId });
		const afterOwner = await resumeSession(sessionId);

		assert.equal(afterStranger?.id, ada.id);
		assert.isNull(afterOwner);
	});

	test('opens nothing with a password changed in the meantime', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const current = await openSession(ada);
		const changePassword = await app.container.make(ChangePassword);

		const late = await overlap(
			() =>
				changePassword.execute(ada, {
					currentPassword: TEST_PASSWORD,
					password: 'a-new-password',
					passwordConfirmation: 'a-new-password',
					sessionId: current,
				}),
			() => openSession(ada),
		);

		const lateUser = await resumeSession(late);
		const currentUser = await resumeSession(current);
		assert.isNull(lateUser);
		assert.equal(currentUser?.id, ada.id);
	});
});
