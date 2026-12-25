import { seo } from '#app/shared/seo';
import type { HttpContext } from '@adonisjs/core/http';

export default class ExpiryDatesController {
	render({ i18n, inertia }: HttpContext) {
		return inertia.render('features/expiry', {
			seo: seo(i18n, 'features.expiry', 'expiry'),
		});
	}
}
