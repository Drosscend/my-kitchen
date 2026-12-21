import { inject } from '@adonisjs/core';
import { RequestPasswordReset } from '#identity/actions/request_password_reset';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class ForgotPasswordController {
	static readonly validator = RequestPasswordReset.validator;

	constructor(private readonly requestPasswordReset: RequestPasswordReset) {}

	render({ inertia }: HttpContext) {
		return inertia.render('auth/forgot_password', {});
	}

	async execute({ request, response, session }: HttpContext) {
		await this.requestPasswordReset.execute(request.only(['email']));

		session.flash('success', "Si un compte existe pour cette adresse, un e-mail vient d'être envoyé");

		return response.redirect().toRoute('session.create');
	}
}
