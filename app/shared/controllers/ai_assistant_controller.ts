import { seo } from '#app/shared/seo';
import { mcpResourceUrl } from '#config/mcp';
import type { HttpContext } from '@adonisjs/core/http';

export default class AiAssistantController {
	render({ i18n, inertia }: HttpContext) {
		return inertia.render('features/assistant', {
			mcpUrl: mcpResourceUrl,
			seo: seo(i18n, 'features.assistant', 'assistant'),
		});
	}
}
