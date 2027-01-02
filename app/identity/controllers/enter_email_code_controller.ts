import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { EnterEmailCode } from '#identity/actions/enter_email_code';
import { EmailToVerifyQuery } from '#identity/queries/email_to_verify_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class EnterEmailCodeController {
	static readonly validator = EnterEmailCode.validator;

	constructor(
		private readonly emailToVerify: EmailToVerifyQuery,
		private readonly enterEmailCode: EnterEmailCode,
	) {}

	async render({ auth, inertia, response }: HttpContext) {
		const user = auth.getUserOrFail();

		if (user.isEmailVerified) {
			return response.redirect().toRoute('households.section', { section: 'inventory' });
		}

		return inertia.render('auth/verify_email', { email: await this.emailToVerify.execute(user) });
	}

	async execute({ auth, i18n, request, response, session }: HttpContext) {
		const result = await this.enterEmailCode.execute(auth.getUserOrFail(), request.only(['code']));

		if (!result.ok) {
			session.flashInputErrors({ code: refusalText(i18n, result.error) });

			return response.redirect().toRoute('verification.notice');
		}

		session.flash('event', { name: 'email-verify' });

		return response.redirect().toIntendedRoute('households.section', { section: 'inventory' });
	}
}
