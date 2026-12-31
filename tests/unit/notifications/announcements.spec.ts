import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { DateTime } from 'luxon';
import { locales } from '#core/domain/locale';
import { SendAnnouncements } from '#notifications/actions/send_announcements';
import { UpdateNotificationSettings } from '#notifications/actions/update_notification_settings';
import { db } from '#shared/services/db';
import { notificationsOf } from '#tests/helpers/notifications';
import { addPushDevice, fakePushSender, restorePushSender } from '#tests/helpers/push';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { Announcements } from '#types/db';
import type { Insertable } from 'kysely';

function textsIn(languages: readonly string[], action?: string) {
	return JSON.stringify(
		Object.fromEntries(
			languages.map((locale) => [
				locale,
				{ title: `Title ${locale}`, summary: `Summary ${locale}`, message: `Message ${locale}`, action },
			]),
		),
	);
}

async function announce(fields: Partial<Insertable<Announcements>> = {}) {
	await db
		.insertInto('announcements')
		.values({ id: 'scan', kind: 'news', texts: textsIn(locales), ...fields })
		.execute();
}

async function sendAnnouncements() {
	const action = await app.container.make(SendAnnouncements);
	await action.execute();
}

test.group('Announcements', (group) => {
	group.each.setup(async () => {
		await resetState();

		return () => restorePushSender();
	});

	test('reaches every account of the time, in its language', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const grace = await createUser('grace@example.com', true, { locale: 'pt-BR' });
		await announce({ path: '/shopping', texts: textsIn(locales, 'Open') });
		const newcomer = await createUser('linus@example.com');

		const toAda = await notificationsOf(ada);
		const toGrace = await notificationsOf(grace);
		const toNewcomer = await notificationsOf(newcomer);

		assert.lengthOf(toAda, 1);
		assert.containSubset(toAda, [
			{
				type: 'news',
				title: 'Title fr',
				body: 'Summary fr',
				announcement: { message: 'Message fr', action: { label: 'Open', url: '/shopping' } },
				isUnread: true,
			},
		]);
		assert.deepEqual(
			toGrace.map(({ title }) => title),
			['Title pt-BR'],
		);
		assert.lengthOf(toNewcomer, 0);
	});

	test('waits for its date', async ({ assert }) => {
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		await addPushDevice(ada, 'https://push.example/ada');
		await announce({ published_at: DateTime.now().plus({ hours: 1 }).toJSDate() });

		await sendAnnouncements();

		const toAda = await notificationsOf(ada);
		assert.lengthOf(toAda, 0);
		assert.lengthOf(sender.sent, 0);
	});

	test('is pushed once, to those who did not turn it off', async ({ assert }) => {
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		const grace = await createUser('grace@example.com', true, { locale: 'en' });
		await addPushDevice(ada, 'https://push.example/ada');
		await addPushDevice(grace, 'https://push.example/grace');
		const updateNotificationSettings = await app.container.make(UpdateNotificationSettings);
		await updateNotificationSettings.execute(ada, { announcementPush: false });
		await announce();
		await announce({ id: 'quiet', is_pushed: false });

		await sendAnnouncements();
		await sendAnnouncements();

		assert.deepEqual(
			sender.sent.map(({ endpoint, message }) => ({ endpoint, message })),
			[
				{
					endpoint: 'https://push.example/grace',
					message: { title: 'Title en', body: 'Summary en', url: '/inventory#announcement-scan' },
				},
			],
		);
	});

	test('is refused without all its texts', async ({ assert }) => {
		await assert.rejects(() => announce({ texts: textsIn(locales.slice(1)) }), /announcements_languages_check/);
		await assert.rejects(
			() => announce({ texts: textsIn(locales).replace('"Summary de"', '""') }),
			/announcements_texts_check/,
		);
		await assert.rejects(() => announce({ path: '/shopping' }), /announcements_action_check/);
		await assert.rejects(() => announce({ path: '//example.com', texts: textsIn(locales, 'Open') }), /path_check/);
	});
});
