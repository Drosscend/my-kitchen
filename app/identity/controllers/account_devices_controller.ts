import { inject } from '@adonisjs/core';
import { AccountMenu } from '#app/identity/account_menu';
import { currentSessionId } from '#app/identity/current_session';
import DeviceTransformer from '#app/notifications/transformers/device_transformer';
import { webPushConfig } from '#config/web_push';
import { DevicesQuery } from '#notifications/queries/devices_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AccountDevicesController {
	constructor(
		private readonly menu: AccountMenu,
		private readonly devices: DevicesQuery,
	) {}

	async render(ctx: HttpContext) {
		const [menu, devices] = await Promise.all([
			this.menu.execute(ctx),
			this.devices.execute(ctx.auth.getUserOrFail(), { sessionId: currentSessionId(ctx) }),
		]);

		return ctx.inertia.render('account/devices', {
			menu,
			devices: DeviceTransformer.transform(devices),
			vapidPublicKey: webPushConfig?.publicKey ?? null,
		});
	}
}
