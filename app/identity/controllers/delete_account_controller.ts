import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { DeleteAccount } from '#identity/actions/delete_account';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class DeleteAccountController {
	static readonly validator = DeleteAccount.validator;

	constructor(private readonly deleteAccount: DeleteAccount) {}

	async execute({ request, response, auth, session, i18n }: HttpContext) {
		const result = await this.deleteAccount.execute(
			auth.getUserOrFail(),
			request.only(['password', 'email', 'reason', 'comment']),
		);

		if (!result.ok) {
			session.flashInputErrors({
				[result.error.type === 'invalid_credentials' ? 'password' : 'email']: refusalText(i18n, result.error),
			});

			return response.redirect().back();
		}

		await auth.use('web').logout();
		session.flash('success', i18n.t('notices.account_deleted'));
		session.flash('event', { name: 'account-delete', data: { reason: request.input('reason') ?? 'none' } });

		return response.redirect().toRoute('session.create');
	}
}
