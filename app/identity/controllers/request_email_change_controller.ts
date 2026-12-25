import { inject } from '@adonisjs/core';
import { identityErrorMessages } from '#app/identity/error_messages';
import { RequestEmailChange } from '#identity/actions/request_email_change';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RequestEmailChangeController {
	static readonly validator = RequestEmailChange.validator;

	constructor(private readonly requestEmailChange: RequestEmailChange) {}

	async execute({ request, response, auth, session }: HttpContext) {
		const result = await this.requestEmailChange.execute(auth.getUserOrFail(), request.only(['email', 'password']));

		if (!result.ok) {
			session.flashInputErrors({
				[result.error.type === 'invalid_credentials' ? 'password' : 'email']: identityErrorMessages[result.error.type],
			});

			return response.redirect().back();
		}

		session.flash(
			'success',
			`Un lien de confirmation a été envoyé à ${result.value.toString()}, l'adresse changera une fois confirmée`,
		);

		return response.redirect().toRoute('account.show');
	}
}
