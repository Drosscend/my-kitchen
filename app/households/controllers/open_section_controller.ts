import { SECTION_ROUTES, type Section } from '#app/households/sections';
import type { HttpContext } from '@adonisjs/core/http';

export default class OpenSectionController {
	/**
	 * A stop on the way to the page, which is the one to show the messages.
	 */
	execute({ params, householdId, response, session }: HttpContext) {
		const section: Section = params.section;
		session.reflash();

		return response.redirect().withQs().toRoute(SECTION_ROUTES[section], { household: householdId.toString() });
	}
}
