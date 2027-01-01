import { inject } from '@adonisjs/core';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { UnlinkGoogleAccount } from '#identity/actions/unlink_google_account';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UnlinkGoogleAccountController {
	constructor(private readonly unlinkGoogleAccount: UnlinkGoogleAccount) {}

	async execute({ auth, response, session, i18n }: HttpContext) {
		const result = await this.unlinkGoogleAccount.execute(auth.getUserOrFail());

		if (!result.ok) {
			throw new OperationRefused(result.error);
		}

		session.flash('success', i18n.t('notices.google_unlinked'));

		return response.redirect().toRoute('account.connection.show');
	}
}
