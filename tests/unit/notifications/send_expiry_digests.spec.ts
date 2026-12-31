import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { DateTime } from 'luxon';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { UpdateInventorySettings } from '#inventory/actions/update_inventory_settings';
import { FollowHouseholdAlerts } from '#notifications/actions/follow_household_alerts';
import { NotifyDevices, type NotifyDevicesParams } from '#notifications/actions/notify_devices';
import { SendExpiryDigests } from '#notifications/actions/send_expiry_digests';
import { UpdateNotificationSettings } from '#notifications/actions/update_notification_settings';
import ExpiryDigestMail from '#notifications/mails/expiry_digest_mail';
import { db } from '#shared/services/db';
import { inDays } from '#tests/helpers/dates';
import { joinHousehold, ownHousehold } from '#tests/helpers/households';
import { notificationsOf } from '#tests/helpers/notifications';
import { addPushDevice, fakePushSender, restorePushSender } from '#tests/helpers/push';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

async function addIngredient(user: User, fields: Partial<InferInput<typeof AddIngredient.validator>>) {
	const action = await app.container.make(AddIngredient);

	const householdId = await ownHousehold(user);

	const result = await action.execute(user, {
		householdId: householdId.toString(),
		name: 'Yaourts',
		quantity: 4,
		unit: 'piece',
		category: 'dairy',
		state: 'fresh',
		lowStockThreshold: 0,
		expiryKind: 'use_by',
		...fields,
	});

	return valueOf(result);
}

async function shareBobsHousehold(ada: User) {
	const bob = await createUser('bob@example.com');
	const bobHouseholdId = await ownHousehold(bob);
	await db.updateTable('households').set({ name: 'Chez Bob' }).where('id', '=', bobHouseholdId.toString()).execute();
	await joinHousehold(ada, bob);

	return bob;
}

const MORNING_IN_PARIS = DateTime.fromObject({ hour: 8 }, { zone: 'Europe/Paris' }).toJSDate();

async function sendDigests(at = MORNING_IN_PARIS) {
	const sendExpiryDigests = await app.container.make(SendExpiryDigests);

	return sendExpiryDigests.execute(at);
}

async function sentDigest(mailer: ReturnType<typeof mail.fake>, recipient = 'ada@example.com') {
	for (const sent of mailer.mails.sent((message) => message instanceof ExpiryDigestMail)) {
		await sent.build();

		if (JSON.stringify(sent.message.nodeMailerMessage.to).includes(recipient)) {
			return sent.message;
		}
	}

	throw new Error(`No expiry digest was sent to ${recipient}`);
}

test.group('SendExpiryDigests', (group) => {
	group.each.setup(async () => {
		await resetState();

		return () => {
			mail.restore();
			restorePushSender();
		};
	});

	test('mails the expired, soon and to check batches, not the others', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		await addIngredient(ada, { name: 'Yaourts', expiresOn: inDays(-1) });
		await addIngredient(ada, { name: 'Crème fraîche', expiresOn: inDays(1) });
		await addIngredient(ada, {
			name: 'Riz',
			category: 'starches',
			state: 'dry',
			expiryKind: 'best_before',
			expiresOn: inDays(-3),
		});
		await addIngredient(ada, { name: 'Beurre', expiresOn: inDays(30) });
		await addIngredient(ada, { name: 'Épinards', state: 'frozen', expiresOn: inDays(-5) });

		const counts = await sendDigests();
		assert.deepEqual(counts, { sent: 1, failed: 0 });

		const message = await sentDigest(mailer);
		message.assertTo('ada@example.com');
		message.assertHtmlIncludes('Yaourts');
		message.assertHtmlIncludes('Crème fraîche');
		message.assertHtmlIncludes('Riz');
		assert.notInclude(message.nodeMailerMessage.html, 'Beurre');
		assert.notInclude(message.nodeMailerMessage.html, 'Épinards');
		assert.include(JSON.stringify(message.nodeMailerMessage.list), '/notifications/unsubscribe/');
	});

	test('writes to each person at eight by their clock, in their language', async ({ assert }) => {
		const mailer = mail.fake();
		const grace = await createUser('grace@example.com', true, { locale: 'en', timeZone: 'America/New_York' });
		await addIngredient(grace, { name: 'Yoghurts', expiresOn: inDays(-2) });

		const inParis = await sendDigests();

		const inNewYork = await sendDigests(
			DateTime.fromObject({ hour: 8, minute: 30 }, { zone: 'America/New_York' }).toJSDate(),
		);

		assert.deepEqual(inParis, { sent: 0, failed: 0 });
		assert.deepEqual(inNewYork, { sent: 1, failed: 0 });
		const message = await sentDigest(mailer, 'grace@example.com');
		message.assertSubject('Yoghurts to keep an eye on');
		message.assertHtmlIncludes('Use by');
	});

	test('mails a batch again only once its date changes', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const yogurts = await addIngredient(ada, { expiresOn: inDays(1) });
		await sendDigests();

		const repeated = await sendDigests();
		assert.deepEqual(repeated, { sent: 0, failed: 0 });

		await db
			.updateTable('ingredient_batches')
			.set({ expires_on: inDays(0) })
			.where('ingredient_id', '=', yogurts.id)
			.execute();

		const counts = await sendDigests();
		assert.deepEqual(counts, { sent: 1, failed: 0 });
		mailer.mails.assertSentCount(ExpiryDigestMail, 2);
	});

	test('skips unverified accounts, and only fills the bell of those who turned the mail off', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const grace = await createUser('grace@example.com', false);
		await addIngredient(ada, { expiresOn: inDays(-1) });
		await addIngredient(grace, { expiresOn: inDays(-1) });
		const updateNotificationSettings = await app.container.make(UpdateNotificationSettings);
		await updateNotificationSettings.execute(ada, { expiryMail: false });

		const counts = await sendDigests();
		const repeated = await sendDigests();

		assert.deepEqual(counts, { sent: 1, failed: 0 });
		assert.deepEqual(repeated, { sent: 0, failed: 0 });
		mailer.mails.assertSentCount(ExpiryDigestMail, 0);
		const toAda = await notificationsOf(ada);
		const toGrace = await notificationsOf(grace);
		const adaHouseholdId = await ownHousehold(ada);
		assert.lengthOf(toAda, 1);
		assert.containSubset(toAda, [
			{
				type: 'expiry_digest',
				title: 'Yaourts à surveiller',
				body: 'Foyer de Ada Lovelace',
				stamps: [{ tone: 'expired', text: '1 périmé' }],
				url: `/households/${adaHouseholdId.toString()}/inventory`,
			},
		]);
		assert.lengthOf(toGrace, 0);
	});

	test('forgets the notices of batches that no longer exist', async ({ assert }) => {
		mail.fake();
		const ada = await createUser('ada@example.com');
		const yogurts = await addIngredient(ada, { expiresOn: inDays(-1) });
		await sendDigests();

		await db.deleteFrom('ingredients').where('id', '=', yogurts.id).execute();
		await sendDigests();

		const expiryNotices = await db.selectFrom('expiry_notices').selectAll().execute();
		assert.lengthOf(expiryNotices, 0);
	});

	test('pushes the digest to the devices, even with the mail off', async ({ assert }) => {
		const mailer = mail.fake();
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		await addIngredient(ada, { name: 'Yaourts', expiresOn: inDays(-1) });
		await addPushDevice(ada, 'https://push.example/one');
		const updateNotificationSettings = await app.container.make(UpdateNotificationSettings);
		await updateNotificationSettings.execute(ada, { expiryMail: false });

		const counts = await sendDigests();
		assert.deepEqual(counts, { sent: 1, failed: 0 });
		mailer.mails.assertSentCount(ExpiryDigestMail, 0);
		const adaHouseholdId = await ownHousehold(ada);
		assert.deepEqual(
			sender.sent.map((push) => push.message),
			[
				{
					title: 'Yaourts à surveiller',
					body: '1 périmé',
					url: `/households/${adaHouseholdId.toString()}/inventory`,
				},
			],
		);
		const repeated = await sendDigests();
		assert.deepEqual(repeated, { sent: 0, failed: 0 });
	});

	test('pushes a batch once while its mail fails, then mails it alone', async ({ assert, cleanup }) => {
		const mailer = mail.fake();
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		await addIngredient(ada, { name: 'Yaourts', expiresOn: inDays(-1) });
		await addPushDevice(ada, 'https://push.example/one');
		const send = mailer.send.bind(mailer);
		cleanup(() => {
			mailer.send = send;
		});
		mailer.send = () => Promise.reject(new Error('The relay is down'));

		const failures = [await sendDigests(), await sendDigests()];
		assert.deepEqual(failures, [
			{ sent: 0, failed: 1 },
			{ sent: 0, failed: 1 },
		]);
		assert.lengthOf(sender.sent, 1);

		mailer.send = send;
		await addIngredient(ada, { name: 'Crème fraîche', expiresOn: inDays(1) });
		const recovered = await sendDigests();
		const repeated = await sendDigests();

		assert.deepEqual(recovered, { sent: 1, failed: 0 });
		assert.deepEqual(repeated, { sent: 0, failed: 0 });
		const message = await sentDigest(mailer);
		message.assertHtmlIncludes('Yaourts');
		message.assertHtmlIncludes('Crème fraîche');
		mailer.mails.assertSentCount(ExpiryDigestMail, 1);
		assert.deepEqual(
			sender.sent.map((push) => push.message.title),
			['Yaourts à surveiller', 'Crème fraîche à surveiller'],
		);
	});

	test('groups the households a member follows in one digest', async ({ assert }) => {
		const mailer = mail.fake();
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		const bob = await shareBobsHousehold(ada);
		await addIngredient(ada, { name: 'Yaourts', expiresOn: inDays(-1) });
		await addIngredient(bob, { name: 'Crème fraîche', expiresOn: inDays(1) });
		await addPushDevice(ada, 'https://push.example/ada');

		const counts = await sendDigests();
		assert.deepEqual(counts, { sent: 2, failed: 0 });

		const toAda = await sentDigest(mailer);
		const toBob = await sentDigest(mailer, 'bob@example.com');
		toAda.assertHtmlIncludes('Chez Bob');
		toAda.assertHtmlIncludes('Yaourts');
		toAda.assertHtmlIncludes('Crème fraîche');
		toBob.assertHtmlIncludes('Crème fraîche');
		assert.notInclude(toBob.nodeMailerMessage.html, 'Yaourts');
		assert.notInclude(toBob.nodeMailerMessage.html, 'Chez Bob');
		assert.deepEqual(
			sender.sent.map((push) => push.message.url),
			['/inventory'],
		);
		const bell = await notificationsOf(ada);
		const households = [await ownHousehold(ada), await ownHousehold(bob)];
		assert.sameDeepMembers(
			bell.map(({ title, body, url }) => ({ title, body, url })),
			[
				{
					title: 'Yaourts à surveiller',
					body: 'Foyer de Ada Lovelace',
					url: `/households/${households[0].toString()}/inventory`,
				},
				{
					title: 'Crème fraîche à surveiller',
					body: 'Chez Bob',
					url: `/households/${households[1].toString()}/inventory`,
				},
			],
		);
	});

	test('leaves out a household the member muted', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const bob = await shareBobsHousehold(ada);
		await addIngredient(ada, { name: 'Yaourts', expiresOn: inDays(-1) });
		await addIngredient(bob, { name: 'Crème fraîche', expiresOn: inDays(1) });
		const bobHouseholdId = await ownHousehold(bob);
		const followHouseholdAlerts = await app.container.make(FollowHouseholdAlerts);
		await followHouseholdAlerts.execute(ada, { householdId: bobHouseholdId.toString(), isFollowed: false });

		await sendDigests();

		const toAda = await sentDigest(mailer);
		toAda.assertHtmlIncludes('Yaourts');
		assert.notInclude(toAda.nodeMailerMessage.html, 'Crème fraîche');
	});

	test('carries on with the next recipients after one fails', async ({ assert, cleanup }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const grace = await createUser('grace@example.com');
		await addIngredient(ada, { expiresOn: inDays(-1) });
		await addIngredient(grace, { expiresOn: inDays(-1) });
		let calls = 0;

		// SAFETY: The digest only calls `execute`; this focused double implements that contract.
		const notifyDevices = {
			execute(_params: NotifyDevicesParams) {
				calls += 1;

				return calls === 1 ? Promise.reject(new Error('The devices are unavailable')) : Promise.resolve(0);
			},
		} as NotifyDevices;

		app.container.swap(NotifyDevices, () => notifyDevices);
		cleanup(() => app.container.restore(NotifyDevices));

		const counts = await sendDigests();
		assert.deepEqual(counts, { sent: 1, failed: 1 });
		mailer.mails.assertSentCount(ExpiryDigestMail, 1);
	});

	test('tells every member of a household about the same batch', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const bob = await shareBobsHousehold(ada);
		await addIngredient(bob, { name: 'Crème fraîche', expiresOn: inDays(1) });

		const counts = await sendDigests();
		assert.deepEqual(counts, { sent: 2, failed: 0 });
		mailer.mails.assertSentCount(ExpiryDigestMail, 2);
		const repeated = await sendDigests();
		assert.deepEqual(repeated, { sent: 0, failed: 0 });
	});

	test('tells nothing of a household that follows no date', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const householdId = await ownHousehold(ada);
		await addIngredient(ada, { expiresOn: inDays(1) });
		const updateSettings = await app.container.make(UpdateInventorySettings);
		await updateSettings.execute(ada, { householdId: householdId.toString(), tracksExpiry: false });

		const counts = await sendDigests();
		assert.deepEqual(counts, { sent: 0, failed: 0 });
		mailer.mails.assertNoneSent();
	});
});
