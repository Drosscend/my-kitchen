import { inject } from '@adonisjs/core';
import { currentSessionId } from '#app/identity/current_session';
import AccountDetailsTransformer from '#app/identity/transformers/account_details_transformer';
import OAuthConnectionTransformer from '#app/identity/transformers/oauth_connection_transformer';
import DeviceTransformer from '#app/notifications/transformers/device_transformer';
import NotificationSettingsTransformer from '#app/notifications/transformers/notification_settings_transformer';
import { isGoogleSignInEnabled } from '#config/ally';
import { mcpResourceUrl } from '#config/mcp';
import { webPushConfig } from '#config/web_push';
import { DEPARTURE_REASONS } from '#identity/domain/departure_reason';
import { AccountDetailsQuery } from '#identity/queries/account_details_query';
import { OAuthConnectionsQuery } from '#identity/queries/oauth_connections_query';
import { ReceiptUsageQuery } from '#inventory/queries/receipt_usage_query';
import { ReceiptReader } from '#inventory/services/receipt_reader';
import { DevicesQuery } from '#notifications/queries/devices_query';
import { HouseholdAlertsQuery } from '#notifications/queries/household_alerts_query';
import { NotificationSettingsQuery } from '#notifications/queries/notification_settings_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AccountController {
	constructor(
		private readonly accountDetails: AccountDetailsQuery,
		private readonly oauthConnections: OAuthConnectionsQuery,
		private readonly notificationSettings: NotificationSettingsQuery,
		private readonly devices: DevicesQuery,
		private readonly householdAlerts: HouseholdAlertsQuery,
		private readonly receiptUsage: ReceiptUsageQuery,
	) {}

	async render(ctx: HttpContext) {
		const { auth, inertia } = ctx;
		const user = auth.getUserOrFail();

		const [account, connections, notifications, devices, alerts, receiptUsage] = await Promise.all([
			this.accountDetails.execute(user),
			this.oauthConnections.execute(user),
			this.notificationSettings.execute(user),
			this.devices.execute(user, { sessionId: currentSessionId(ctx) }),
			this.householdAlerts.execute(user),
			this.receiptUsage.execute(user),
		]);

		return inertia.render('account/show', {
			account: AccountDetailsTransformer.transform(account),
			oauthConnections: OAuthConnectionTransformer.transform(connections),
			notifications: NotificationSettingsTransformer.transform(notifications),
			devices: DeviceTransformer.transform(devices),
			isSharingKitchen: alerts.some(({ isShared }) => isShared),
			receiptUsage: ReceiptReader.isConfigured() ? receiptUsage : null,
			vapidPublicKey: webPushConfig?.publicKey ?? null,
			mcpUrl: mcpResourceUrl,
			canSignInWithGoogle: isGoogleSignInEnabled,
			departureReasons: [...DEPARTURE_REASONS],
		});
	}
}
