import { inject } from '@adonisjs/core';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { MemberHouseholdsQuery } from '#households/queries/member_households_query';
import { ReceivedInvitationsQuery } from '#households/queries/received_invitations_query';
import type { MemberHousehold } from '#households/queries/member_households_query';
import type { ReceivedInvitation } from '#households/queries/received_invitations_query';
import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';

declare module '@adonisjs/core/http' {
	interface HttpContext {
		householdId: HouseholdIdentifier;
		memberHouseholds: MemberHousehold[];
		receivedInvitations: ReceivedInvitation[];
	}
}

const REMEMBERED_HOUSEHOLD_COOKIE = 'household';

@inject()
export default class HouseholdMiddleware {
	constructor(
		private readonly memberHouseholds: MemberHouseholdsQuery,
		private readonly receivedInvitations: ReceivedInvitationsQuery,
	) {}

	async handle(ctx: HttpContext, next: NextFn) {
		const { auth, params, request, response, inertia } = ctx;
		const user = auth.getUserOrFail();

		const [households, invitations] = await Promise.all([
			this.memberHouseholds.execute(user.getIdentifier()),
			this.receivedInvitations.execute(user),
		]);

		const requested: string | undefined = params.household;

		const household = requested
			? households.find(({ id }) => id === requested)
			: (households.find(({ id }) => id === request.cookie(REMEMBERED_HOUSEHOLD_COOKIE)) ??
				households.find(({ isOwn }) => isOwn));

		if (!household) {
			response.status(404);

			return inertia.render('errors/not_found', {});
		}

		if (requested) {
			response.cookie(REMEMBERED_HOUSEHOLD_COOKIE, household.id, { maxAge: '400d' });
		}

		ctx.householdId = HouseholdIdentifier.fromString(household.id);
		ctx.memberHouseholds = households;
		ctx.receivedInvitations = invitations;

		return next();
	}
}
