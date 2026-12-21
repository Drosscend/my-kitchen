import { inject } from '@adonisjs/core';
import { ChangePassword } from '#identity/actions/change_password';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class ChangePasswordController {
	static readonly validator = ChangePassword.validator;

	constructor(private readonly changePassword: ChangePassword) {}

	async execute({ request, response, auth, session }: HttpContext) {
		const user = auth.getUserOrFail();

		const result = await this.changePassword.execute(
			user,
			request.only(['currentPassword', 'password', 'passwordConfirmation']),
		);

		if (!result.ok) {
			session.flashInputErrors({ currentPassword: 'Mot de passe actuel incorrect' });

			return response.redirect().back();
		}

		await auth.use('web').login(result.value);
		session.flash('success', user.hasPassword ? 'Mot de passe modifié' : 'Mot de passe défini');

		return response.redirect().toRoute('account.show');
	}
}
