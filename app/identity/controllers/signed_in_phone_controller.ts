import { inject } from '@adonisjs/core';
import { SignedInPhoneQuery } from '#identity/queries/signed_in_phone_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class SignedInPhoneController {
	constructor(private readonly signedInPhone: SignedInPhoneQuery) {}

	async execute({ auth, response }: HttpContext) {
		return response.json({ phone: await this.signedInPhone.execute(auth.getUserOrFail()) });
	}
}
