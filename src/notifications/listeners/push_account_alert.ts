import { inject } from '@adonisjs/core';
import { I18n } from '@adonisjs/i18n';
import { NotifyDevices } from '#notifications/actions/notify_devices';
import type { AccountAlert } from '#identity/events/account_alert';

@inject()
export default class PushAccountAlert {
	constructor(
		private readonly devices: NotifyDevices,
		private readonly i18n: I18n,
	) {}

	async handle({ user, change }: AccountAlert) {
		const values = {
			email: user.email,
			client: change.type === 'application_connected' ? change.clientName : '',
		};

		await this.devices.execute({
			userId: user.getIdentifier(),
			alert: 'security',
			message: {
				title: this.i18n.t(`push.security.${change.type}.title`, values),
				body: this.i18n.t(`push.security.${change.type}.body`, values),
				url: '/account',
			},
		});
	}
}
