import { inject } from '@adonisjs/core';
import { isGoogleSignInEnabled } from '#config/ally';
import { VerifyUserCredentials } from '#identity/actions/verify_user_credentials';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class LoginController {
	static readonly validator = VerifyUserCredentials.validator;

	constructor(private readonly verifyUserCredentials: VerifyUserCredentials) {}

	render({ inertia }: HttpContext) {
		inertia.clearHistory();

		return inertia.render('auth/login', { canSignInWithGoogle: isGoogleSignInEnabled });
	}

	async execute({ request, response, auth, session, i18n }: HttpContext) {
		const result = await this.verifyUserCredentials.execute(request.only(['email', 'password']));

		if (!result.ok) {
			session.flashInputErrors({ password: i18n.t('refusals.wrong_sign_in') });

			return response.redirect().back();
		}

		await auth.use('web').login(result.value);
		session.flash('hasSignedIn', true);

		return response.redirect().toIntendedRoute('households.section', { section: 'inventory' });
	}
}
