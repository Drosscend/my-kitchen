import { isGoogleSignInEnabled } from '#config/ally';
import type { HttpContext } from '@adonisjs/core/http';

export default class GoogleRedirectController {
	async execute({ ally, request, response, session, i18n }: HttpContext) {
		if (!isGoogleSignInEnabled) {
			session.flash('error', i18n.t('refusals.google_unavailable'));

			return response.redirect().toRoute('session.create');
		}

		session.put('time_zone', request.input('timeZone'));

		return ally.use('google').redirect();
	}
}
