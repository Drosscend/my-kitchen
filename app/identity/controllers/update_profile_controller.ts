import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { UpdateProfile } from '#identity/actions/update_profile';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateProfileController {
	static readonly validator = UpdateProfile.validator;

	constructor(private readonly updateProfile: UpdateProfile) {}

	async execute({ request, response, auth, session, i18n }: HttpContext) {
		const result = await this.updateProfile.execute(auth.getUserOrFail(), request.only(['name']));

		if (!result.ok) {
			session.flashInputErrors({ name: refusalText(i18n, result.error) });

			return response.redirect().back();
		}

		session.flash('success', i18n.t('notices.profile_saved'));

		return response.redirect().toRoute('account.show');
	}
}
