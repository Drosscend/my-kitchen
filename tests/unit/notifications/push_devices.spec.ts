import { createECDH, randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { createServer, type AddressInfo, type Socket } from 'node:net';
import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { DateTime } from 'luxon';
import { generateVAPIDKeys } from 'web-push';
import { CloseSession } from '#identity/actions/close_session';
import { OpenSession } from '#identity/actions/open_session';
import { NotifyDevices } from '#notifications/actions/notify_devices';
import { RemovePushDevice } from '#notifications/actions/remove_push_device';
import { SendTestPush } from '#notifications/actions/send_test_push';
import { UpdateNotificationSettings } from '#notifications/actions/update_notification_settings';
import { DevicesQuery } from '#notifications/queries/devices_query';
import { PushSubscriptionRepository } from '#notifications/repositories/push_subscription_repository';
import { PushSender } from '#notifications/services/push_sender';
import { db } from '#shared/services/db';
import { addPushDevice, fakePushSender, restorePushSender } from '#tests/helpers/push';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';

function storedDevices() {
	return db.selectFrom('push_subscriptions').select(['session_id', 'endpoint']).orderBy('endpoint').execute();
}

async function notify(user: User, alert: 'expiry' | 'security') {
	const notifyDevices = await app.container.make(NotifyDevices);

	return notifyDevices.execute({
		userId: user.getIdentifier(),
		alert,
		message: () => ({ title: 'Titre', body: 'Texte', url: '/account/connection' }),
	});
}

test.group('Push devices', (group) => {
	group.each.setup(async () => {
		await resetState();

		return () => restorePushSender();
	});

	test('moves a browser to the account that adds it last', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const grace = await createUser('grace@example.com');

		await addPushDevice(ada, 'https://push.example/one');
		const graceDeviceId = await addPushDevice(grace, 'https://push.example/one');

		const devices = await storedDevices();
		assert.deepEqual(devices, [{ session_id: graceDeviceId, endpoint: 'https://push.example/one' }]);
	});

	test('lists the sessions of the account, the one asking first, with those that are notified', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const grace = await createUser('grace@example.com');
		const openSession = await app.container.make(OpenSession);
		const current = await openSession.execute(ada, { userAgent: 'iPhone Safari/604.1' });
		const expired = await openSession.execute(ada, {});
		const notified = await addPushDevice(ada, 'https://push.example/one');
		await addPushDevice(grace, 'https://push.example/two');
		await db
			.updateTable('sessions')
			.set({ last_used_at: DateTime.now().minus({ days: 31 }).toJSDate() })
			.where('id', '=', expired)
			.execute();
		const devicesQuery = await app.container.make(DevicesQuery);

		const devices = await devicesQuery.execute(ada, { sessionId: current });

		assert.containsSubset(devices, [
			{ id: current, browser: 'Safari', system: 'iPhone', kind: 'phone', isCurrent: true, isNotified: false },
			{ id: notified, browser: 'Chrome', system: 'Windows', kind: 'computer', isCurrent: false, isNotified: true },
		]);
		assert.deepEqual(
			devices.map(({ id }) => id),
			[current, notified],
		);
	});

	test('tells the day of the last use by the clock of the account', async ({ assert }) => {
		const ada = await createUser('ada@example.com', true, { timeZone: 'Asia/Tokyo' });
		const openSession = await app.container.make(OpenSession);
		const sessionId = await openSession.execute(ada, {});
		const yesterdayEvening = DateTime.utc().minus({ days: 1 }).set({ hour: 20 });
		await db.updateTable('sessions').set({ last_used_at: yesterdayEvening.toJSDate() }).execute();
		const devicesQuery = await app.container.make(DevicesQuery);

		const [device] = await devicesQuery.execute(ada, { sessionId });

		assert.equal(device.lastUsedOn, yesterdayEvening.plus({ days: 1 }).toISODate());
	});

	test('stops notifying a device once its session is closed', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const closed = await addPushDevice(ada, 'https://push.example/one');
		const kept = await addPushDevice(ada, 'https://push.example/two');
		const closeSession = await app.container.make(CloseSession);

		await closeSession.execute(ada, { sessionId: closed });

		const devices = await storedDevices();
		assert.deepEqual(devices, [{ session_id: kept, endpoint: 'https://push.example/two' }]);
	});

	test('replaces the subscription of a browser whose address changed', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const sessionId = await addPushDevice(ada, 'https://push.example/one');
		const subscriptions = await app.container.make(PushSubscriptionRepository);

		await subscriptions.save({
			userId: ada.getIdentifier(),
			sessionId,
			endpoint: 'https://push.example/two',
			p256dh: 'p256dh-key',
			auth: 'auth-secret',
		});

		const devices = await storedDevices();
		assert.deepEqual(devices, [{ session_id: sessionId, endpoint: 'https://push.example/two' }]);
	});

	test('attaches nothing to the session of somebody else', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const eve = await createUser('eve@example.com');
		const openSession = await app.container.make(OpenSession);
		const sessionId = await openSession.execute(ada, {});
		const subscriptions = await app.container.make(PushSubscriptionRepository);

		await subscriptions.save({
			userId: eve.getIdentifier(),
			sessionId,
			endpoint: 'https://push.example/eve',
			p256dh: 'p256dh-key',
			auth: 'auth-secret',
		});

		const devices = await storedDevices();
		assert.lengthOf(devices, 0);
	});

	test('removes a device of the account', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const deviceId = await addPushDevice(ada, 'https://push.example/one');
		const removePushDevice = await app.container.make(RemovePushDevice);

		const removed = await removePushDevice.execute(ada, { deviceId });

		assert.isTrue(removed.ok);
		const devices = await storedDevices();
		assert.lengthOf(devices, 0);
	});

	test('pushes to every device and forgets the gone ones', async ({ assert }) => {
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		await addPushDevice(ada, 'https://push.example/one');
		await addPushDevice(ada, 'https://push.example/two');
		sender.gone.add('https://push.example/two');

		const reached = await notify(ada, 'security');
		assert.equal(reached, 1);
		assert.lengthOf(sender.sent, 2);
		const devices = await storedDevices();
		assert.deepEqual(
			devices.map((device) => device.endpoint),
			['https://push.example/one'],
		);
	});

	test('reaches the other devices when a push service fails', async ({ assert }) => {
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		await addPushDevice(ada, 'https://push.example/one');
		await addPushDevice(ada, 'https://push.example/two');
		sender.failing.add('https://push.example/one');

		const reached = await notify(ada, 'security');
		assert.equal(reached, 1);
		assert.lengthOf(sender.sent, 2);
		const devices = await storedDevices();
		assert.lengthOf(devices, 2);
	});

	test('gives up on a push service that never answers', async ({ assert, cleanup }) => {
		const connections = new Set<Socket>();
		const silentService = createServer((socket) => connections.add(socket));
		await once(silentService.listen(0, '127.0.0.1'), 'listening');
		cleanup(() => {
			for (const socket of connections) {
				socket.destroy();
			}

			silentService.close();
		});
		const device = createECDH('prime256v1');
		device.generateKeys();
		// SAFETY: A server listening on a TCP port has an address with a port.
		const { port } = silentService.address() as AddressInfo;
		const sender = new PushSender({ ...generateVAPIDKeys(), subject: 'mailto:ada@example.com' }, 100);

		await assert.rejects(
			() =>
				sender.send(
					{
						endpoint: `https://127.0.0.1:${port}/push`,
						p256dh: device.getPublicKey('base64url'),
						auth: randomBytes(16).toString('base64url'),
					},
					{ title: 'Titre', body: 'Texte', url: '/account/connection' },
				),
			/operation was aborted/,
		);
	});

	test('pushes nothing for an alert turned off', async ({ assert }) => {
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		await addPushDevice(ada, 'https://push.example/one');
		const updateNotificationSettings = await app.container.make(UpdateNotificationSettings);
		await updateNotificationSettings.execute(ada, { securityPush: false });

		const reached = await notify(ada, 'security');
		assert.equal(reached, 0);
		const expiryReached = await notify(ada, 'expiry');
		assert.equal(expiryReached, 1);
		assert.lengthOf(sender.sent, 1);
	});

	test('pushes nothing while web push is not configured', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		await addPushDevice(ada, 'https://push.example/one');

		const reached = await notify(ada, 'security');
		assert.equal(reached, 0);
	});

	test('reports a test sent to a device that is gone', async ({ assert }) => {
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		const deviceId = await addPushDevice(ada, 'https://push.example/one');
		const sendTestPush = await app.container.make(SendTestPush);

		const delivered = await sendTestPush.execute(ada, { deviceId });
		assert.isTrue(delivered.ok);

		sender.gone.add('https://push.example/one');
		const result = await sendTestPush.execute(ada, { deviceId });

		assert.deepEqual(result, { ok: false, error: { type: 'push_device_gone' } });
		const devices = await storedDevices();
		assert.lengthOf(devices, 0);
	});
});
