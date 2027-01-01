import { inject } from '@adonisjs/core';
import { currentSessionId } from '#app/identity/current_session';
import { CloseOtherSessions } from '#identity/actions/close_other_sessions';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class SignOutOtherDevicesController {
	constructor(private readonly closeOtherSessions: CloseOtherSessions) {}

	async execute(ctx: HttpContext) {
		const { response, auth, session, i18n } = ctx;
		await this.closeOtherSessions.execute(auth.getUserOrFail(), {
			sessionId: currentSessionId(ctx),
		});
		session.flash('success', i18n.t('notices.other_devices_signed_out'));

		return response.redirect().toRoute('account.devices.show');
	}
}
