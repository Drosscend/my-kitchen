import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { ChooseAvatar } from '#identity/actions/choose_avatar';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class ChooseAvatarController {
	static readonly validator = ChooseAvatar.validator;

	constructor(private readonly chooseAvatar: ChooseAvatar) {}

	async execute({ request, response, auth }: HttpContext) {
		await this.chooseAvatar.execute(auth.getUserOrFail(), request.only(['avatar']));

		return response.redirect().back(urlFor('account.profile.show'));
	}
}
