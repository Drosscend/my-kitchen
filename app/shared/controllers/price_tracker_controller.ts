import { seo } from '#app/shared/seo';
import type { HttpContext } from '@adonisjs/core/http';

export default class PriceTrackerController {
	render({ i18n, inertia }: HttpContext) {
		return inertia.render('features/prices', {
			seo: seo(i18n, 'features.prices'),
		});
	}
}
