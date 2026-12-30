import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { AddPushDevice } from '#notifications/actions/add_push_device';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AddPushDeviceController {
	static readonly validator = AddPushDevice.validator;

	constructor(private readonly addPushDevice: AddPushDevice) {}

	async execute({ request, response, auth, session, i18n }: HttpContext) {
		const result = await this.addPushDevice.execute(auth.getUserOrFail(), {
			...request.only(['endpoint', 'keys']),
			userAgent: request.header('user-agent'),
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		session.flash('success', i18n.t('notices.device_added'));
		session.flash('event', { name: 'push-enable' });

		return response.redirect().toRoute('account.show');
	}
}
