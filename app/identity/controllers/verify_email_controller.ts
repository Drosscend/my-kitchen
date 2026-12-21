import { inject } from '@adonisjs/core';
import { identityErrorMessages } from '#app/identity/error_messages';
import { VerifyEmail } from '#identity/actions/verify_email';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class VerifyEmailController {
	constructor(private readonly verifyEmail: VerifyEmail) {}

	async execute({ params, response, session, auth }: HttpContext) {
		const result = await this.verifyEmail.execute({ token: params.token });

		if (!result.ok) {
			session.flash('error', identityErrorMessages[result.error.type]);

			if (!auth.user) {
				return response.redirect().toRoute('session.create');
			}

			return response.redirect().toRoute(auth.user.isEmailVerified ? 'account.show' : 'verification.notice');
		}

		session.flash('success', 'Adresse e-mail confirmée');
		session.flash('event', { name: 'email-verify' });

		if (!auth.user) {
			return response.redirect().toRoute('session.create');
		}

		return response.redirect().toIntendedRoute('households.section', { section: 'inventory' });
	}
}
