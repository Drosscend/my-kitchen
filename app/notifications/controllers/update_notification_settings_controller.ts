import { inject } from '@adonisjs/core';
import { AccountMenu } from '#app/identity/account_menu';
import { currentSessionId } from '#app/identity/current_session';
import NotificationSettingsTransformer from '#app/notifications/transformers/notification_settings_transformer';
import { webPushConfig } from '#config/web_push';
import { UpdateNotificationSettings } from '#notifications/actions/update_notification_settings';
import { DevicesQuery } from '#notifications/queries/devices_query';
import { HouseholdAlertsQuery } from '#notifications/queries/household_alerts_query';
import { NotificationSettingsQuery } from '#notifications/queries/notification_settings_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateNotificationSettingsController {
	static readonly validator = UpdateNotificationSettings.validator;

	constructor(
		private readonly menu: AccountMenu,
		private readonly notificationSettings: NotificationSettingsQuery,
		private readonly devices: DevicesQuery,
		private readonly householdAlerts: HouseholdAlertsQuery,
		private readonly updateNotificationSettings: UpdateNotificationSettings,
	) {}

	async render(ctx: HttpContext) {
		const user = ctx.auth.getUserOrFail();

		const [menu, notifications, devices, alerts] = await Promise.all([
			this.menu.execute(ctx),
			this.notificationSettings.execute(user),
			this.devices.execute(user, { sessionId: currentSessionId(ctx) }),
			this.householdAlerts.execute(user),
		]);

		return ctx.inertia.render('account/notifications', {
			menu,
			notifications: NotificationSettingsTransformer.transform(notifications),
			isSharingKitchen: alerts.some(({ isShared }) => isShared),
			isThisDeviceNotified: devices.some((device) => device.isCurrent && device.isNotified),
			vapidPublicKey: webPushConfig?.publicKey ?? null,
		});
	}

	async execute({ request, response, auth, session, i18n }: HttpContext) {
		await this.updateNotificationSettings.execute(
			auth.getUserOrFail(),
			request.only([
				'expiryMail',
				'expiryPush',
				'securityPush',
				'cookingPush',
				'householdCookingPush',
				'invitationPush',
				'householdPush',
				'announcementPush',
			]),
		);

		session.flash('success', i18n.t('notices.notifications_saved'));

		return response.redirect().toRoute('account.notifications.show');
	}
}
