import { inject } from '@adonisjs/core';
import { SendEmailVerification } from '#identity/actions/send_email_verification';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class EmailVerificationController {
	constructor(private readonly sendEmailVerification: SendEmailVerification) {}

	render({ auth, inertia, response }: HttpContext) {
		if (auth.getUserOrFail().isEmailVerified) {
			return response.redirect().toRoute('households.section', { section: 'inventory' });
		}

		return inertia.render('auth/verify_email', {});
	}

	async execute({ auth, response, session, i18n }: HttpContext) {
		const result = await this.sendEmailVerification.execute(auth.getUserOrFail());

		if (result.ok) {
			session.flash('success', i18n.t('notices.verification_resent'));
		}

		return response.redirect().toRoute('verification.notice');
	}
}
