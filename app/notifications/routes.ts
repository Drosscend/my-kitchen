import router from '@adonisjs/core/services/router';
import { HOUSEHOLD_ID_PATTERN } from '#households/domain/household_identifier';
import { middleware } from '#start/kernel';
import { testPushThrottle } from '#start/limiter';

const UpdateNotificationSettingsController = () =>
	import('#app/notifications/controllers/update_notification_settings_controller');

const FollowHouseholdAlertsController = () =>
	import('#app/notifications/controllers/follow_household_alerts_controller');

const MarkNotificationsReadController = () =>
	import('#app/notifications/controllers/mark_notifications_read_controller');

const AddPushDeviceController = () => import('#app/notifications/controllers/add_push_device_controller');
const ResumePushDeviceController = () => import('#app/notifications/controllers/resume_push_device_controller');
const RemovePushDeviceController = () => import('#app/notifications/controllers/remove_push_device_controller');
const SendTestPushController = () => import('#app/notifications/controllers/send_test_push_controller');
const UnsubscribeController = () => import('#app/notifications/controllers/unsubscribe_controller');

router
	.group(() => {
		router
			.get('account/notifications', [UpdateNotificationSettingsController, 'render'])
			.as('account.notifications.show')
			.use(middleware.household());
		router
			.put('account/notifications', [UpdateNotificationSettingsController, 'execute'])
			.as('account.notifications.update');
		router
			.put('account/notifications/households/:household', [FollowHouseholdAlertsController, 'execute'])
			.where('household', HOUSEHOLD_ID_PATTERN)
			.as('account.notifications.households.update');
		router
			.put('account/notifications/read', [MarkNotificationsReadController, 'execute'])
			.as('account.notifications.read');
		router.post('account/push-devices', [AddPushDeviceController, 'execute']).as('account.push_devices.store');
		router.put('account/push-devices', [ResumePushDeviceController, 'execute']).as('account.push_devices.resume');
		router
			.delete('account/push-devices/:id', [RemovePushDeviceController, 'execute'])
			.as('account.push_devices.destroy');
		router
			.post('account/push-devices/:id/test', [SendTestPushController, 'execute'])
			.as('account.push_devices.test')
			.use(testPushThrottle);
	})
	.use([middleware.auth(), middleware.verified()]);

router.get('notifications/unsubscribe/:token', [UnsubscribeController, 'render']).as('notifications.unsubscribe.show');

router.post('notifications/unsubscribe/:token', [UnsubscribeController, 'execute']).as('notifications.unsubscribe');
