import { inject } from '@adonisjs/core';
import { HouseholdOverview } from '#app/households/household_overview';
import { CURRENCY_VALUES } from '#inventory/domain/spending';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class HouseholdPricesController {
	constructor(private readonly overview: HouseholdOverview) {}

	async render(ctx: HttpContext) {
		const overview = await this.overview.execute(ctx);

		return ctx.inertia.render('households/prices', {
			overview,
			currencies: [...CURRENCY_VALUES],
		});
	}
}
