import type { HttpContext } from '@adonisjs/core/http';

export default class ConnectionErrorController {
	render({ inertia, response }: HttpContext) {
		response.status(400);

		return inertia.render('oauth/error', {});
	}
}
