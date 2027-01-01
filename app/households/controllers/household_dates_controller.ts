import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import { HouseholdOverview } from '#app/households/household_overview';
import ExpiryWarningTransformer from '#app/inventory/transformers/expiry_warning_transformer';
import { ExpiryWarningsQuery } from '#inventory/queries/expiry_warnings_query';

@inject()
export default class HouseholdDatesController {
	constructor(
		private readonly overview: HouseholdOverview,
		private readonly expiryWarnings: ExpiryWarningsQuery,
	) {}

	async render(ctx: HttpContext) {
		const [overview, warnings] = await Promise.all([
			this.overview.execute(ctx),
			this.expiryWarnings.execute(ctx.auth.getUserOrFail(), ctx.householdId),
		]);

		if (!warnings) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return ctx.inertia.render('households/dates', {
			overview,
			expiryWarnings: ExpiryWarningTransformer.transform(warnings),
		});
	}
}
