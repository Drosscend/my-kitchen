import { inject } from '@adonisjs/core';
import { RemoveSignedOutDevice } from '#notifications/actions/remove_signed_out_device';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class LogoutController {
	static readonly validator = RemoveSignedOutDevice.validator;

	constructor(private readonly removeSignedOutDevice: RemoveSignedOutDevice) {}

	async execute({ auth, request, response }: HttpContext) {
		await this.removeSignedOutDevice.execute(auth.getUserOrFail(), request.only(['device']));
		await auth.use('web').logout();

		return response.redirect().toRoute('session.create');
	}
}
