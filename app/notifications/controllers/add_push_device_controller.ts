import { inject } from '@adonisjs/core';
import { AddPushDevice } from '#notifications/actions/add_push_device';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AddPushDeviceController {
	static readonly validator = AddPushDevice.validator;

	constructor(private readonly addPushDevice: AddPushDevice) {}

	async execute({ request, response, auth, session }: HttpContext) {
		await this.addPushDevice.execute(auth.getUserOrFail(), {
			...request.only(['endpoint', 'keys']),
			userAgent: request.header('user-agent'),
		});

		session.flash('success', 'Cet appareil recevra les notifications');
		session.flash('event', { name: 'push-enable' });

		return response.redirect().toRoute('account.show');
	}
}
