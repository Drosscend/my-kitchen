import { seo } from '#app/shared/seo';
import { mcpResourceUrl } from '#config/mcp';
import type { HttpContext } from '@adonisjs/core/http';

export default class HomeController {
	render({ auth, i18n, inertia, response }: HttpContext) {
		if (auth.user) {
			return response.redirect().toRoute('households.section', { section: 'inventory' });
		}

		return inertia.render('home', {
			mcpUrl: mcpResourceUrl,
			seo: seo(i18n, 'home', 'home'),
		});
	}
}
