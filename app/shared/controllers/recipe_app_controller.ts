import { seo } from '#app/shared/seo';
import type { HttpContext } from '@adonisjs/core/http';

export default class RecipeAppController {
	render({ inertia }: HttpContext) {
		return inertia.render('features/recipes', {
			seo: seo(
				'features.recipes',
				'Application gratuite pour ranger ses recettes et cuisiner',
				'Range tes recettes dans une application gratuite : recherche par ingrédient, étapes avec leurs quantités, minuteurs et mode cuisine sur plusieurs écrans.',
			),
		});
	}
}
