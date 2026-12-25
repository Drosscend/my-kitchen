import { inject } from '@adonisjs/core';
import { identityErrorMessages } from '#app/identity/error_messages';
import { DeleteAccount } from '#identity/actions/delete_account';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class DeleteAccountController {
	static readonly validator = DeleteAccount.validator;

	constructor(private readonly deleteAccount: DeleteAccount) {}

	async execute({ request, response, auth, session }: HttpContext) {
		const result = await this.deleteAccount.execute(
			auth.getUserOrFail(),
			request.only(['password', 'email', 'reason', 'comment']),
		);

		if (!result.ok) {
			session.flashInputErrors({
				[result.error.type === 'invalid_credentials' ? 'password' : 'email']: identityErrorMessages[result.error.type],
			});

			return response.redirect().back();
		}

		await auth.use('web').logout();
		session.flash('success', 'Compte supprimé');
		session.flash('event', { name: 'account-delete', data: { reason: request.input('reason') ?? 'none' } });

		return response.redirect().toRoute('session.create');
	}
}
