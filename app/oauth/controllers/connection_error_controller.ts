import type { HttpContext } from '@adonisjs/core/http';

/**
 * Where the authorization server sends a person whose connection it cannot
 * hand back to the assistant.
 */
export default class ConnectionErrorController {
	render({ inertia, response }: HttpContext) {
		response.status(400);

		return inertia.render('oauth/error', {});
	}
}
