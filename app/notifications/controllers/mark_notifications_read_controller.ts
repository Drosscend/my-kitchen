import { inject } from '@adonisjs/core';
import { MarkNotificationsRead } from '#notifications/actions/mark_notifications_read';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class MarkNotificationsReadController {
	static readonly validator = MarkNotificationsRead.validator;

	constructor(private readonly markNotificationsRead: MarkNotificationsRead) {}

	async execute({ request, response, auth }: HttpContext) {
		await this.markNotificationsRead.execute(auth.getUserOrFail(), request.only(['until']));

		return response.noContent();
	}
}
