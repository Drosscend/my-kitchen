import { isGoogleSignInEnabled } from '#config/ally';
import type { HttpContext } from '@adonisjs/core/http';

export default class GoogleLinkController {
	/**
	 * Google sends every user back to the same address: the session tells
	 * the callback that this one asked for a link.
	 */
	async execute({ ally, auth, response, session }: HttpContext) {
		if (!isGoogleSignInEnabled) {
			session.flash('error', "La connexion avec Google n'est pas disponible");

			return response.redirect().toRoute('account.show');
		}

		session.put('google_link_user_id', auth.getUserOrFail().id);

		return ally.use('google').redirect();
	}
}
