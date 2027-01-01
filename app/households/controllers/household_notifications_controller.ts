import { inject } from '@adonisjs/core';
import { HouseholdOverview } from '#app/households/household_overview';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class HouseholdNotificationsController {
	constructor(private readonly overview: HouseholdOverview) {}

	async render(ctx: HttpContext) {
		const overview = await this.overview.execute(ctx);

		return ctx.inertia.render('households/notifications', { overview });
	}
}
