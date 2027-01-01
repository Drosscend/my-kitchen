import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { isGoogleSignInEnabled } from '#config/ally';
import type { HttpContext } from '@adonisjs/core/http';

export default class GoogleLinkController {
	/**
	 * Google sends every user back to the same address: the session tells the callback that this one asked for a link.
	 */
	async execute({ ally, auth, session }: HttpContext) {
		if (!isGoogleSignInEnabled) {
			throw new OperationRefused({ type: 'google_unavailable' }, urlFor('account.connection.show'));
		}

		session.put('google_link_user_id', auth.getUserOrFail().id);

		return ally.use('google').redirect();
	}
}
