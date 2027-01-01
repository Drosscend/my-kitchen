import { inject } from '@adonisjs/core';
import { currentSessionId } from '#app/identity/current_session';
import AccountMenuTransformer from '#app/identity/transformers/account_menu_transformer';
import { OAuthConnectionsQuery } from '#identity/queries/oauth_connections_query';
import { ReceiptUsageQuery } from '#inventory/queries/receipt_usage_query';
import { ReceiptReader } from '#inventory/services/receipt_reader';
import { DevicesQuery } from '#notifications/queries/devices_query';
import type { HttpContext } from '@adonisjs/core/http';

/**
 * The state of each section of the account, which the menu shows beside all of them on a wide screen.
 */
@inject()
export class AccountMenu {
	constructor(
		private readonly devices: DevicesQuery,
		private readonly oauthConnections: OAuthConnectionsQuery,
		private readonly receiptUsage: ReceiptUsageQuery,
	) {}

	async execute(ctx: HttpContext) {
		const user = ctx.auth.getUserOrFail();

		const [devices, connections, receiptUsage] = await Promise.all([
			this.devices.execute(user, { sessionId: currentSessionId(ctx) }),
			this.oauthConnections.execute(user),
			ReceiptReader.isConfigured() ? this.receiptUsage.execute(user) : null,
		]);

		return AccountMenuTransformer.transform({ user, devices, connections, receiptUsage });
	}
}
