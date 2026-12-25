import { seo } from '#app/shared/seo';
import type { HttpContext } from '@adonisjs/core/http';

export default class ShoppingListController {
	render({ i18n, inertia }: HttpContext) {
		return inertia.render('features/shopping', {
			seo: seo(i18n, 'features.shopping', 'shopping'),
		});
	}
}
