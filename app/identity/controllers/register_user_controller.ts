import { inject } from '@adonisjs/core';
import { identityErrorMessages } from '#app/identity/error_messages';
import { isGoogleSignInEnabled } from '#config/ally';
import { RegisterUser } from '#identity/actions/register_user';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RegisterUserController {
	static readonly validator = RegisterUser.validator;

	constructor(private readonly registerUser: RegisterUser) {}

	render({ inertia }: HttpContext) {
		return inertia.render('auth/signup', { canSignInWithGoogle: isGoogleSignInEnabled });
	}

	async execute({ request, response, auth, session }: HttpContext) {
		const result = await this.registerUser.execute(request.only(['name', 'email', 'password', 'passwordConfirmation']));

		if (!result.ok) {
			session.flashInputErrors({
				[result.error.type === 'invalid_first_name' ? 'name' : 'email']: identityErrorMessages[result.error.type],
			});

			return response.redirect().back();
		}

		await auth.use('web').login(result.value);
		session.flash('success', "Un e-mail de confirmation vient de t'être envoyé");
		session.flash('event', { name: 'signup-complete', data: { method: 'email' } });

		return response.redirect().toRoute('verification.notice');
	}
}
