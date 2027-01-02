import { inject } from '@adonisjs/core';
import { FinishWelcome } from '#identity/actions/finish_welcome';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class FinishWelcomeController {
	constructor(private readonly finishWelcome: FinishWelcome) {}

	async execute({ auth, response }: HttpContext) {
		await this.finishWelcome.execute(auth.getUserOrFail());

		return response.noContent();
	}
}
