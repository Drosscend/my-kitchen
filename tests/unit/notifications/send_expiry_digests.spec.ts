import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { AddIngredient, type AddIngredientParams } from '#inventory/actions/add_ingredient';
import { AddPushDevice } from '#notifications/actions/add_push_device';
import { FollowHouseholdAlerts } from '#notifications/actions/follow_household_alerts';
import { NotifyDevices, type NotifyDevicesParams } from '#notifications/actions/notify_devices';
import { SendExpiryDigests } from '#notifications/actions/send_expiry_digests';
import { UpdateNotificationSettings } from '#notifications/actions/update_notification_settings';
import ExpiryDigestMail from '#notifications/mails/expiry_digest_mail';
import { db } from '#shared/services/db';
import { inDays } from '#tests/helpers/dates';
import { joinHousehold, ownHousehold } from '#tests/helpers/households';
import { fakePushSender, restorePushSender } from '#tests/helpers/push';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';

async function addIngredient(user: User, params: Partial<AddIngredientParams>) {
	const addIngredient = await app.container.make(AddIngredient);

	const result = await addIngredient.execute({
		householdId: await ownHousehold(user),
		name: 'Yaourts',
		quantity: 4,
		unit: 'piece',
		category: 'dairy',
		state: 'fresh',
		lowStockThreshold: 0,
		expiryKind: 'use_by',
		...params,
	});

	if (!result.ok) {
		throw new Error(`Cannot add the test ingredient: ${result.error.type}`);
	}

	return result.value;
}

/**
 * Bob's household under a name of its own, joined by Ada.
 */
async function shareBobsHousehold(ada: User) {
	const bob = await createUser('bob@example.com');
	const bobHouseholdId = await ownHousehold(bob);
	await db.updateTable('households').set({ name: 'Chez Bob' }).where('id', '=', bobHouseholdId.toString()).execute();
	await joinHousehold(ada, bob);

	return bob;
}

async function sendDigests() {
	const sendExpiryDigests = await app.container.make(SendExpiryDigests);

	return sendExpiryDigests.execute();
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
		assert.notInclude(String(message.nodeMailerMessage.html), 'Beurre');
		assert.notInclude(String(message.nodeMailerMessage.html), 'Épinards');
		assert.include(JSON.stringify(message.nodeMailerMessage.list), '/notifications/unsubscribe/');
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

	test('skips unverified accounts and those who turned the mail off', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const grace = await createUser('grace@example.com', false);
		await addIngredient(ada, { expiresOn: inDays(-1) });
		await addIngredient(grace, { expiresOn: inDays(-1) });
		const updateNotificationSettings = await app.container.make(UpdateNotificationSettings);
		await updateNotificationSettings.execute({
			userId: ada.getIdentifier(),
			changes: { expiryMail: false },
		});

		const counts = await sendDigests();
		assert.deepEqual(counts, { sent: 0, failed: 0 });
		mailer.mails.assertSentCount(ExpiryDigestMail, 0);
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
		const addPushDevice = await app.container.make(AddPushDevice);
		await addPushDevice.execute({
			userId: ada.getIdentifier(),
			endpoint: 'https://push.example/one',
			p256dh: 'p256dh-key',
			auth: 'auth-secret',
			userAgent: '',
		});
		const updateNotificationSettings = await app.container.make(UpdateNotificationSettings);
		await updateNotificationSettings.execute({
			userId: ada.getIdentifier(),
			changes: { expiryMail: false },
		});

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

	test('groups the households a member follows in one digest', async ({ assert }) => {
		const mailer = mail.fake();
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		const bob = await shareBobsHousehold(ada);
		await addIngredient(ada, { name: 'Yaourts', expiresOn: inDays(-1) });
		await addIngredient(bob, { name: 'Crème fraîche', expiresOn: inDays(1) });
		const addPushDevice = await app.container.make(AddPushDevice);
		await addPushDevice.execute({
			userId: ada.getIdentifier(),
			endpoint: 'https://push.example/ada',
			p256dh: 'p256dh-key',
			auth: 'auth-secret',
			userAgent: '',
		});

		const counts = await sendDigests();
		assert.deepEqual(counts, { sent: 2, failed: 0 });

		const toAda = await sentDigest(mailer);
		const toBob = await sentDigest(mailer, 'bob@example.com');
		toAda.assertHtmlIncludes('Chez Bob');
		toAda.assertHtmlIncludes('Yaourts');
		toAda.assertHtmlIncludes('Crème fraîche');
		toBob.assertHtmlIncludes('Crème fraîche');
		assert.notInclude(String(toBob.nodeMailerMessage.html), 'Yaourts');
		assert.notInclude(String(toBob.nodeMailerMessage.html), 'Chez Bob');
		assert.deepEqual(
			sender.sent.map((push) => push.message.url),
			['/inventory'],
		);
	});

	test('leaves out a household the member muted', async ({ assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const bob = await shareBobsHousehold(ada);
		await addIngredient(ada, { name: 'Yaourts', expiresOn: inDays(-1) });
		await addIngredient(bob, { name: 'Crème fraîche', expiresOn: inDays(1) });
		const followHouseholdAlerts = await app.container.make(FollowHouseholdAlerts);
		await followHouseholdAlerts.execute({
			userId: ada.getIdentifier(),
			householdId: await ownHousehold(bob),
			isFollowed: false,
		});

		await sendDigests();

		const toAda = await sentDigest(mailer);
		toAda.assertHtmlIncludes('Yaourts');
		assert.notInclude(String(toAda.nodeMailerMessage.html), 'Crème fraîche');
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
});
