import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { RemovePushDevice } from '#notifications/actions/remove_push_device';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RemovePushDeviceController {
	constructor(private readonly removePushDevice: RemovePushDevice) {}

	async execute({ response, auth, session, params, i18n }: HttpContext) {
		const result = await this.removePushDevice.execute(auth.getUserOrFail(), { deviceId: params.id });

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		session.flash('success', i18n.t('notices.device_removed'));

		return response.redirect().toRoute('account.devices.show');
	}
}
