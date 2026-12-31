import { inject } from '@adonisjs/core';
import { Notify } from '#notifications/actions/notify';
import type { AccountAlert } from '#identity/events/account_alert';
import type { NotificationContent } from '#notifications/domain/notification';

function contentOf({ user, change }: AccountAlert): NotificationContent {
	switch (change.type) {
		case 'email_changed':
			return { type: change.type, email: user.email };
		case 'application_connected':
			return { type: change.type, client: change.clientName };
		default:
			return { type: change.type };
	}
}

@inject()
export default class NotifyAccountAlert {
	constructor(private readonly notify: Notify) {}

	async handle(event: AccountAlert) {
		await this.notify.execute({
			userId: event.user.getIdentifier(),
			alert: 'security',
			content: contentOf(event),
		});
	}
}
