import { inject } from '@adonisjs/core';
import { NotifyDevices } from '#notifications/actions/notify_devices';
import type { AccountAlert } from '#identity/events/account_alert';

@inject()
export default class PushAccountAlert {
	constructor(private readonly devices: NotifyDevices) {}

	async handle({ user, change }: AccountAlert) {
		const values = {
			email: user.email,
			client: change.type === 'application_connected' ? change.clientName : '',
		};

		await this.devices.execute({
			userId: user.getIdentifier(),
			alert: 'security',
			message: (i18n) => ({
				title: i18n.t(`push.security.${change.type}.title`, values),
				body: i18n.t(`push.security.${change.type}.body`, values),
				url: '/account',
			}),
		});
	}
}
