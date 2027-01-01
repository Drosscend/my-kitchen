import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { VerifyEmail } from '#identity/actions/verify_email';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class VerifyEmailController {
	constructor(private readonly verifyEmail: VerifyEmail) {}

	async execute({ params, response, session, auth, i18n }: HttpContext) {
		const result = await this.verifyEmail.execute({ token: params.token });

		if (!result.ok) {
			const signedInUrl = auth.user?.isEmailVerified
				? urlFor('account.connection.show')
				: urlFor('verification.notice');

			throw new OperationRefused(result.error, auth.user ? signedInUrl : urlFor('session.create'));
		}

		session.flash('success', i18n.t('notices.email_confirmed'));
		session.flash('event', { name: 'email-verify' });

		if (!auth.user) {
			return response.redirect().toRoute('session.create');
		}

		return response.redirect().toIntendedRoute('households.section', { section: 'inventory' });
	}
}
