import { seo } from '#app/shared/seo';
import type { HttpContext } from '@adonisjs/core/http';

/**
 * The page that presents households and what their members share to visitors.
 */
export default class HouseholdSharingController {
	render({ inertia }: HttpContext) {
		return inertia.render('features/sharing', {
			seo: seo(
				'features.sharing',
				'Liste de courses et garde-manger partagés en famille',
				'Application gratuite pour partager la liste de courses, l’inventaire du garde-manger et les recettes en famille, en couple ou en colocation. Invite par e-mail ou par lien.',
			),
		});
	}
}
