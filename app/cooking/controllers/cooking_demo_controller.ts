import { inject } from '@adonisjs/core';
import { cookingErrorMessages } from '#app/cooking/error_messages';
import { StartDemoCookingSession } from '#cooking/actions/start_demo_cooking_session';
import { DEMO_RECIPE } from '#cooking/domain/demo_recipe';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class CookingDemoController {
	static readonly validator = StartDemoCookingSession.validator;

	constructor(private readonly startDemoCookingSession: StartDemoCookingSession) {}

	render({ inertia }: HttpContext) {
		return inertia.render('cook/demo', { recipe: DEMO_RECIPE });
	}

	async execute({ request, response }: HttpContext) {
		const result = await this.startDemoCookingSession.execute(request.only(['currentStepIndex', 'activeTimers']));

		if (!result.ok) {
			return response.serviceUnavailable({ error: cookingErrorMessages.code_exhausted });
		}

		return response.created({ code: result.value });
	}
}
