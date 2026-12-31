import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { MemberHouseholdsQuery } from '#households/queries/member_households_query';
import { ReceivedInvitationsQuery } from '#households/queries/received_invitations_query';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import { NotificationsQuery } from '#notifications/queries/notifications_query';
import type { MemberHousehold } from '#households/queries/member_households_query';
import type { ReceivedInvitation } from '#households/queries/received_invitations_query';
import type { InventorySettingsView } from '#inventory/queries/inventory_settings_query';
import type { NotificationView } from '#notifications/queries/notifications_query';
import type { NextFn } from '@adonisjs/core/types/http';

declare module '@adonisjs/core/http' {
	interface HttpContext {
		householdId: HouseholdIdentifier;
		inventorySettings: InventorySettingsView;
		memberHouseholds: MemberHousehold[];
		receivedNotifications: NotificationView[];
		receivedInvitations: ReceivedInvitation[];
	}
}

const REMEMBERED_HOUSEHOLD_COOKIE = 'household';

@inject()
export default class HouseholdMiddleware {
	constructor(
		private readonly memberHouseholds: MemberHouseholdsQuery,
		private readonly receivedInvitations: ReceivedInvitationsQuery,
		private readonly notifications: NotificationsQuery,
		private readonly inventorySettings: InventorySettingsQuery,
	) {}

	async handle(ctx: HttpContext, next: NextFn) {
		const { auth, params, request, response } = ctx;
		const user = auth.getUserOrFail();

		const [households, invitations, notifications] = await Promise.all([
			this.memberHouseholds.execute(user.getIdentifier()),
			this.receivedInvitations.execute(user),
			this.notifications.execute(user),
		]);

		const requested: string | undefined = params.household;

		const household = requested
			? households.find(({ id }) => id === requested)
			: (households.find(({ id }) => id === request.cookie(REMEMBERED_HOUSEHOLD_COOKIE)) ??
				households.find(({ isOwn }) => isOwn));

		if (!household) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		if (requested) {
			response.cookie(REMEMBERED_HOUSEHOLD_COOKIE, household.id, { maxAge: '400d' });
		}

		const householdId = HouseholdIdentifier.fromString(household.id);
		const settings = await this.inventorySettings.execute(user, householdId);

		if (!settings) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		ctx.householdId = householdId;
		ctx.inventorySettings = settings;
		ctx.memberHouseholds = households;
		ctx.receivedInvitations = invitations;
		ctx.receivedNotifications = notifications;

		return next();
	}
}
