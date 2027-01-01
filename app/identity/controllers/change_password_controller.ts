import { inject } from '@adonisjs/core';
import { currentSessionId } from '#app/identity/current_session';
import { ChangePassword } from '#identity/actions/change_password';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class ChangePasswordController {
	static readonly validator = ChangePassword.validator;

	constructor(private readonly changePassword: ChangePassword) {}

	async execute(ctx: HttpContext) {
		const { request, response, auth, session, i18n } = ctx;
		const user = auth.getUserOrFail();

		const result = await this.changePassword.execute(user, {
			...request.only(['currentPassword', 'password', 'passwordConfirmation']),
			sessionId: currentSessionId(ctx),
		});

		if (!result.ok) {
			session.flashInputErrors({ currentPassword: i18n.t('refusals.wrong_current_password') });

			return response.redirect().back();
		}

		session.flash('success', i18n.t(user.hasPassword ? 'notices.password_changed' : 'notices.password_set'));

		return response.redirect().toRoute('account.connection.show');
	}
}
