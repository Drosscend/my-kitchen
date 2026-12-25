import { inject } from '@adonisjs/core';
import { StartDemoCookingSession } from '#cooking/actions/start_demo_cooking_session';
import { demoRecipe } from '#cooking/domain/demo_recipe';
import { localeOf } from '#core/domain/locale';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class CookingDemoController {
	static readonly validator = StartDemoCookingSession.validator;

	constructor(private readonly startDemoCookingSession: StartDemoCookingSession) {}

	render({ i18n, inertia }: HttpContext) {
		return inertia.render('cook/demo', { recipe: demoRecipe(i18n) });
	}

	async execute({ request, response, i18n }: HttpContext) {
		const result = await this.startDemoCookingSession.execute({
			...request.only(['currentStepIndex', 'activeTimers']),
			locale: localeOf(i18n.locale),
		});

		if (!result.ok) {
			return response.serviceUnavailable({ error: i18n.t('refusals.code_exhausted') });
		}

		return response.created({ code: result.value });
	}
}
