import { inject } from '@adonisjs/core';
import { notificationErrorMessages } from '#app/notifications/error_messages';
import { AddPushDevice } from '#notifications/actions/add_push_device';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AddPushDeviceController {
	static readonly validator = AddPushDevice.validator;

	constructor(private readonly addPushDevice: AddPushDevice) {}

	async execute({ request, response, auth, session }: HttpContext) {
		const result = await this.addPushDevice.execute(auth.getUserOrFail(), {
			...request.only(['endpoint', 'keys']),
			userAgent: request.header('user-agent'),
		});

		if (!result.ok) {
			session.flash('error', notificationErrorMessages[result.error.type]);

			return response.redirect().toRoute('account.show');
		}

		session.flash('success', 'Cet appareil recevra les notifications');
		session.flash('event', { name: 'push-enable' });

		return response.redirect().toRoute('account.show');
	}
}
