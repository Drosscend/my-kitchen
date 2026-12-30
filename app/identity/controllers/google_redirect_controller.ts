import { urlFor } from '@adonisjs/core/services/url_builder';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { isGoogleSignInEnabled } from '#config/ally';
import type { HttpContext } from '@adonisjs/core/http';

export default class GoogleRedirectController {
	async execute({ ally, request, session }: HttpContext) {
		if (!isGoogleSignInEnabled) {
			throw new OperationRefused({ type: 'google_unavailable' }, urlFor('session.create'));
		}

		session.put('time_zone', request.input('timeZone'));

		return ally.use('google').redirect();
	}
}
