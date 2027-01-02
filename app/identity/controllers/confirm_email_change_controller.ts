import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { ConfirmEmailChange } from '#identity/actions/confirm_email_change';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class ConfirmEmailChangeController {
	constructor(private readonly confirmEmailChange: ConfirmEmailChange) {}

	async execute({ params, response, session, auth, i18n }: HttpContext) {
		const result = await this.confirmEmailChange.execute({ token: params.token });

		if (!result.ok) {
			throw new OperationRefused(result.error, urlFor(auth.user ? 'account.connection.show' : 'session.create'));
		}

		session.flash('success', i18n.t('notices.email_confirmed'));

		if (!auth.user) {
			return response.redirect().toRoute('session.create');
		}

		return response.redirect().toIntendedRoute('households.section', { section: 'inventory' });
	}
}
