import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { currentSessionId } from '#app/identity/current_session';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { AddPushDevice } from '#notifications/actions/add_push_device';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AddPushDeviceController {
	static readonly validator = AddPushDevice.validator;

	constructor(private readonly addPushDevice: AddPushDevice) {}

	async execute(ctx: HttpContext) {
		const { request, response, auth, session, i18n } = ctx;

		const result = await this.addPushDevice.execute(auth.getUserOrFail(), {
			...request.only(['endpoint', 'keys']),
			sessionId: currentSessionId(ctx),
		});

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		session.flash('success', i18n.t('notices.device_added'));
		session.flash('event', { name: 'push-enable' });

		return response.redirect().back(urlFor('account.devices.show'));
	}
}
