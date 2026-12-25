import { inject } from '@adonisjs/core';
import { refusalText } from '#app/shared/refusals';
import { RevokeOAuthConnection } from '#identity/actions/revoke_oauth_connection';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class RevokeOAuthConnectionController {
	constructor(private readonly revokeOAuthConnection: RevokeOAuthConnection) {}

	async execute({ response, auth, session, params, i18n }: HttpContext) {
		const result = await this.revokeOAuthConnection.execute(auth.getUserOrFail(), { connectionId: params.id });

		if (!result.ok) {
			session.flash('error', refusalText(i18n, result.error));

			return response.redirect().toRoute('account.show');
		}

		session.flash('success', i18n.t('notices.access_revoked'));

		return response.redirect().toRoute('account.show');
	}
}
