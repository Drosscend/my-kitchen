import { inject } from '@adonisjs/core';
import { currentSessionId } from '#app/identity/current_session';
import { CloseSession } from '#identity/actions/close_session';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class LogoutController {
	constructor(private readonly closeSession: CloseSession) {}

	async execute(ctx: HttpContext) {
		const { auth, response } = ctx;
		await this.closeSession.execute(auth.getUserOrFail(), {
			sessionId: currentSessionId(ctx),
		});
		await auth.use('web').logout();

		return response.redirect().toRoute('session.create');
	}
}
