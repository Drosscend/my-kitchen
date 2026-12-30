import { inject } from '@adonisjs/core';
import AccountDetailsTransformer from '#app/identity/transformers/account_details_transformer';
import OAuthConnectionTransformer from '#app/identity/transformers/oauth_connection_transformer';
import NotificationSettingsTransformer from '#app/notifications/transformers/notification_settings_transformer';
import PushDeviceTransformer from '#app/notifications/transformers/push_device_transformer';
import { isGoogleSignInEnabled } from '#config/ally';
import { mcpResourceUrl } from '#config/mcp';
import { webPushConfig } from '#config/web_push';
import { DEPARTURE_REASONS } from '#identity/domain/departure_reason';
import { AccountDetailsQuery } from '#identity/queries/account_details_query';
import { OAuthConnectionsQuery } from '#identity/queries/oauth_connections_query';
import { ReceiptUsageQuery } from '#inventory/queries/receipt_usage_query';
import { ReceiptReader } from '#inventory/services/receipt_reader';
import { HouseholdAlertsQuery } from '#notifications/queries/household_alerts_query';
import { NotificationSettingsQuery } from '#notifications/queries/notification_settings_query';
import { PushDevicesQuery } from '#notifications/queries/push_devices_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AccountController {
	constructor(
		private readonly accountDetails: AccountDetailsQuery,
		private readonly oauthConnections: OAuthConnectionsQuery,
		private readonly notificationSettings: NotificationSettingsQuery,
		private readonly pushDevices: PushDevicesQuery,
		private readonly householdAlerts: HouseholdAlertsQuery,
		private readonly receiptUsage: ReceiptUsageQuery,
	) {}

	async render({ auth, inertia }: HttpContext) {
		const user = auth.getUserOrFail();

		const [account, connections, notifications, devices, alerts, receiptUsage] = await Promise.all([
			this.accountDetails.execute(user),
			this.oauthConnections.execute(user),
			this.notificationSettings.execute(user),
			this.pushDevices.execute(user),
			this.householdAlerts.execute(user),
			this.receiptUsage.execute(user),
		]);

		return inertia.render('account/show', {
			account: AccountDetailsTransformer.transform(account),
			oauthConnections: OAuthConnectionTransformer.transform(connections),
			notifications: NotificationSettingsTransformer.transform(notifications),
			pushDevices: PushDeviceTransformer.transform(devices),
			isSharingKitchen: alerts.some(({ isShared }) => isShared),
			receiptUsage: ReceiptReader.isConfigured() ? receiptUsage : null,
			vapidPublicKey: webPushConfig?.publicKey ?? null,
			mcpUrl: mcpResourceUrl,
			canSignInWithGoogle: isGoogleSignInEnabled,
			departureReasons: [...DEPARTURE_REASONS],
		});
	}
}
