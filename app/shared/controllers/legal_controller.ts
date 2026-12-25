import { seo } from '#app/shared/seo';
import type { HttpContext } from '@adonisjs/core/http';

export default class LegalController {
	render({ i18n, inertia }: HttpContext) {
		return inertia.render('legal/show', {
			seo: seo(i18n, 'legal.show', 'legal'),
		});
	}
}
