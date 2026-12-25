import { seo } from '#app/shared/seo';
import type { HttpContext } from '@adonisjs/core/http';

export default class RecipeAppController {
	render({ i18n, inertia }: HttpContext) {
		return inertia.render('features/recipes', {
			seo: seo(i18n, 'features.recipes', 'recipes'),
		});
	}
}
