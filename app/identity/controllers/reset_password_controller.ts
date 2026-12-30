import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { ResetPassword } from '#identity/actions/reset_password';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class ResetPasswordController {
	static readonly validator = ResetPassword.validator;

	constructor(private readonly resetPassword: ResetPassword) {}

	render({ inertia, params }: HttpContext) {
		return inertia.render('auth/reset_password', { token: params.token });
	}

	async execute({ request, response, session, i18n }: HttpContext) {
		const result = await this.resetPassword.execute(request.only(['token', 'password', 'passwordConfirmation']));

		if (!result.ok) {
			throw new OperationRefused(result.error, urlFor('password.forgot'));
		}

		session.flash('success', i18n.t('notices.password_reset'));

		return response.redirect().toRoute('session.create');
	}
}
