import { seo } from '#app/shared/seo';
import type { HttpContext } from '@adonisjs/core/http';

export default class HouseholdSharingController {
	render({ i18n, inertia }: HttpContext) {
		return inertia.render('features/sharing', {
			seo: seo(i18n, 'features.sharing', 'sharing'),
		});
	}
}
