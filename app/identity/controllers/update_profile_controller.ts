import { inject } from '@adonisjs/core';
import { identityErrorMessages } from '#app/identity/error_messages';
import { UpdateProfile } from '#identity/actions/update_profile';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateProfileController {
	static readonly validator = UpdateProfile.validator;

	constructor(private readonly updateProfile: UpdateProfile) {}

	async execute({ request, response, auth, session }: HttpContext) {
		const result = await this.updateProfile.execute(auth.getUserOrFail(), request.only(['name']));

		if (!result.ok) {
			session.flashInputErrors({ name: identityErrorMessages[result.error.type] });

			return response.redirect().back();
		}

		session.flash('success', 'Profil enregistré');

		return response.redirect().toRoute('account.show');
	}
}
