import { inject } from '@adonisjs/core';
import { cookingErrorMessages } from '#app/cooking/error_messages';
import CookingSessionTransformer from '#app/cooking/transformers/cooking_session_transformer';
import { UpdateCookingSession } from '#cooking/actions/update_cooking_session';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateCookingSessionStateController {
	static readonly validator = UpdateCookingSession.validator;

	constructor(private readonly updateCookingSession: UpdateCookingSession) {}

	async execute({ request, params, response }: HttpContext) {
		const result = await this.updateCookingSession.execute({
			...request.only(['currentStepIndex', 'activeTimers', 'closed']),
			code: params.code,
		});

		if (!result.ok) {
			return response.notFound({ error: cookingErrorMessages.session_not_found });
		}

		return response.json(new CookingSessionTransformer(result.value).toObject());
	}
}
