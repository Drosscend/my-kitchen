import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { RequestEmailChange } from '#identity/actions/request_email_change';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RequestEmailChangeController {
	static readonly validator = RequestEmailChange.validator;

	constructor(private readonly requestEmailChange: RequestEmailChange) {}

	async execute({ request, response, auth, session, i18n }: HttpContext) {
		const result = await this.requestEmailChange.execute(auth.getUserOrFail(), request.only(['email', 'password']));

		if (!result.ok) {
			session.flashInputErrors({
				[result.error.type === 'invalid_credentials' ? 'password' : 'email']: refusalText(i18n, result.error),
			});

			return response.redirect().back();
		}

		session.flash('success', i18n.t('notices.email_change_sent', { email: result.value.toString() }));

		return response.redirect().toRoute('account.connection.show');
	}
}
