import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { RemovePushDevice } from '#notifications/actions/remove_push_device';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RemovePushDeviceController {
	constructor(private readonly removePushDevice: RemovePushDevice) {}

	async execute({ response, auth, session, params, i18n }: HttpContext) {
		const result = await this.removePushDevice.execute(auth.getUserOrFail(), { deviceId: params.id });

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().toRoute('account.show');
		}

		session.flash('success', i18n.t('notices.device_removed'));

		return response.redirect().toRoute('account.show');
	}
}
