import { inject } from '@adonisjs/core';
import { CloseSession } from '#identity/actions/close_session';
import { RemoveSignedOutDevice } from '#notifications/actions/remove_signed_out_device';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class LogoutController {
	static readonly validator = RemoveSignedOutDevice.validator;

	constructor(
		private readonly removeSignedOutDevice: RemoveSignedOutDevice,
		private readonly closeSession: CloseSession,
	) {}

	async execute({ auth, request, response, session }: HttpContext) {
		const user = auth.getUserOrFail();
		await this.removeSignedOutDevice.execute(user, request.only(['device']));
		await this.closeSession.execute(user, { sessionId: session.get(auth.use('web').sessionKeyName) });
		await auth.use('web').logout();

		return response.redirect().toRoute('session.create');
	}
}
