import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { errors } from '@vinejs/vine';
import { LeaveHousehold } from '#households/actions/leave_household';
import { AddPushDevice } from '#notifications/actions/add_push_device';
import { FollowHouseholdAlerts } from '#notifications/actions/follow_household_alerts';
import { RemovePushDevice } from '#notifications/actions/remove_push_device';
import { SendTestPush } from '#notifications/actions/send_test_push';
import { UpdateNotificationSettings } from '#notifications/actions/update_notification_settings';
import { HouseholdAlertsQuery } from '#notifications/queries/household_alerts_query';
import { NotificationSettingsQuery } from '#notifications/queries/notification_settings_query';
import { db } from '#shared/services/db';
import { joinHousehold, ownHousehold } from '#tests/helpers/households';
import { overlap } from '#tests/helpers/overlap';
import { addPushDevice, fakePushSender, restorePushSender } from '#tests/helpers/push';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';

test.group('Notification operations', (group) => {
	group.each.setup(async () => {
		await resetState();

		return () => restorePushSender();
	});

	test('refuses a push service the server should not call', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const action = await app.container.make(AddPushDevice);
		const keys = { p256dh: 'p256dh-key', auth: 'auth-secret' };

		for (const endpoint of ['http://1.1.1.1/one', 'https://postgres/one', 'https://localhost/one']) {
			await assert.rejects(
				() => action.execute(ada, { endpoint, keys, sessionId: 'this-device' }),
				errors.E_VALIDATION_ERROR,
			);
		}

		for (const endpoint of [
			'https://127.0.0.1/one',
			'https://[::1]/one',
			'https://10.0.0.4/one',
			'https://1.1.1.1:5432/one',
		]) {
			const refused = await action.execute(ada, { endpoint, keys, sessionId: 'this-device' });
			assert.deepEqual(refused, { ok: false, error: { type: 'push_service_refused' } }, endpoint);
		}

		const devices = await db.selectFrom('push_subscriptions').selectAll().execute();
		assert.lengthOf(devices, 0);
	});

	test('answers a stranger as if the device did not exist', async ({ assert }) => {
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		const eve = await createUser('eve@example.com');
		const adaDeviceId = await addPushDevice(ada, 'https://push.example/ada');
		const removePushDevice = await app.container.make(RemovePushDevice);
		const sendTestPush = await app.container.make(SendTestPush);

		for (const deviceId of [adaDeviceId, 'unknown']) {
			const refusals = [
				await removePushDevice.execute(eve, { deviceId }),
				await sendTestPush.execute(eve, { deviceId }),
			];

			for (const refusal of refusals) {
				assert.deepEqual(refusal, { ok: false, error: { type: 'push_device_not_found' } });
			}
		}

		assert.lengthOf(sender.sent, 0);
		const devices = await db.selectFrom('push_subscriptions').select('session_id').execute();
		assert.deepEqual(devices, [{ session_id: adaDeviceId }]);
	});

	test('lets a member mute a household, which a stranger does not find', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const eve = await createUser('eve@example.com');
		await joinHousehold(bob, ada);
		const adaHousehold = await ownHousehold(ada);
		const householdId = adaHousehold.toString();
		const followHouseholdAlerts = await app.container.make(FollowHouseholdAlerts);
		const householdAlerts = await app.container.make(HouseholdAlertsQuery);

		const muted = await followHouseholdAlerts.execute(bob, { householdId, isFollowed: false });
		const refused = await followHouseholdAlerts.execute(eve, { householdId, isFollowed: false });

		assert.isTrue(muted.ok);
		assert.deepEqual(refused, { ok: false, error: { type: 'household_not_found' } });
		const adaAlerts = await householdAlerts.execute(ada);
		const bobAlerts = await householdAlerts.execute(bob);
		assert.isTrue(adaAlerts.find(({ id }) => id.equals(adaHousehold))?.isFollowed);
		assert.isFalse(bobAlerts.find(({ id }) => id.equals(adaHousehold))?.isFollowed);
	});

	test('does not mute a household its member is leaving', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(bob, ada);
		const adaHousehold = await ownHousehold(ada);
		const householdId = adaHousehold.toString();
		const leaveHousehold = await app.container.make(LeaveHousehold);
		const followHouseholdAlerts = await app.container.make(FollowHouseholdAlerts);

		const muted = await overlap(
			() => leaveHousehold.execute(bob, { householdId }),
			() => followHouseholdAlerts.execute(bob, { householdId, isFollowed: false }),
		);

		assert.deepEqual(muted, { ok: false, error: { type: 'household_not_found' } });
	});

	test('changes only the settings it is given', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const updateNotificationSettings = await app.container.make(UpdateNotificationSettings);
		const notificationSettings = await app.container.make(NotificationSettingsQuery);

		await updateNotificationSettings.execute(ada, { expiryMail: false });
		await updateNotificationSettings.execute(ada, { householdCookingPush: true });

		const settings = await notificationSettings.execute(ada);
		assert.deepEqual(settings, {
			expiryMail: false,
			expiryPush: true,
			securityPush: true,
			cookingPush: true,
			householdCookingPush: true,
			invitationPush: true,
			householdPush: true,
			announcementPush: true,
		});
	});
});
