import { inject } from '@adonisjs/core';
import { CloseSession } from '#identity/actions/close_session';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class SignOutDeviceController {
	constructor(private readonly closeSession: CloseSession) {}

	async execute({ response, auth, session, params, i18n }: HttpContext) {
		await this.closeSession.execute(auth.getUserOrFail(), { sessionId: params.id });
		session.flash('success', i18n.t('notices.device_signed_out'));

		return response.redirect().toRoute('account.devices.show');
	}
}
