import { inject } from '@adonisjs/core';
import { identityErrorMessages } from '#app/identity/error_messages';
import { UnlinkGoogleAccount } from '#identity/actions/unlink_google_account';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UnlinkGoogleAccountController {
	constructor(private readonly unlinkGoogleAccount: UnlinkGoogleAccount) {}

	async execute({ auth, response, session }: HttpContext) {
		const result = await this.unlinkGoogleAccount.execute(auth.getUserOrFail());

		if (!result.ok) {
			session.flash('error', identityErrorMessages[result.error.type]);

			return response.redirect().toRoute('account.show');
		}

		session.flash('success', 'Compte Google délié');

		return response.redirect().toRoute('account.show');
	}
}
