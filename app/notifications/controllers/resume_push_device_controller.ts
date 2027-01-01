import { inject } from '@adonisjs/core';
import { currentSessionId } from '#app/identity/current_session';
import { AddPushDevice } from '#notifications/actions/add_push_device';
import type { HttpContext } from '@adonisjs/core/http';

/**
 * The browser sends its subscription by itself once its user signs in again: nobody asked, so nothing is told.
 */
@inject()
export default class ResumePushDeviceController {
	static readonly validator = AddPushDevice.validator;

	constructor(private readonly addPushDevice: AddPushDevice) {}

	async execute(ctx: HttpContext) {
		const { request, response, auth } = ctx;
		await this.addPushDevice.execute(auth.getUserOrFail(), {
			...request.only(['endpoint', 'keys']),
			sessionId: currentSessionId(ctx),
		});

		return response.noContent();
	}
}
