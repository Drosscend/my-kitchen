import { inject } from '@adonisjs/core';
import { HouseholdOverview } from '#app/households/household_overview';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class HouseholdMembersController {
	constructor(private readonly overview: HouseholdOverview) {}

	async render(ctx: HttpContext) {
		const overview = await this.overview.execute(ctx);

		return ctx.inertia.render('households/members', {
			overview,
			// SAFETY: only CreateInvitationLinkController flashes this key, with the address it made.
			invitationLink: ctx.session.flashMessages.get('invitationLink') as string | undefined,
		});
	}
}
