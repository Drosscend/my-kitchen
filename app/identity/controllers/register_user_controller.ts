import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { isGoogleSignInEnabled } from '#config/ally';
import { localeOf } from '#core/domain/locale';
import { RegisterUser } from '#identity/actions/register_user';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RegisterUserController {
	static readonly validator = RegisterUser.validator;

	constructor(private readonly registerUser: RegisterUser) {}

	render({ inertia }: HttpContext) {
		return inertia.render('auth/signup', { canSignInWithGoogle: isGoogleSignInEnabled });
	}

	async execute({ request, response, auth, session, i18n }: HttpContext) {
		const result = await this.registerUser.execute({
			...request.only(['name', 'email', 'password', 'passwordConfirmation', 'timeZone']),
			locale: localeOf(i18n.locale),
		});

		if (!result.ok) {
			session.flashInputErrors({
				[result.error.type === 'invalid_first_name' ? 'name' : 'email']: refusalText(i18n, result.error),
			});

			return response.redirect().back();
		}

		await auth.use('web').login(result.value);
		session.flash('success', i18n.t('notices.verification_sent'));
		session.flash('event', { name: 'signup-complete', data: { method: 'email' } });

		return response.redirect().toRoute('verification.notice');
	}
}
