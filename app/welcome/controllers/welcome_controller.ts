import { inject } from '@adonisjs/core';
import { HouseholdOverview } from '#app/households/household_overview';
import { currentSessionId } from '#app/identity/current_session';
import AccountDetailsTransformer from '#app/identity/transformers/account_details_transformer';
import OAuthConnectionTransformer from '#app/identity/transformers/oauth_connection_transformer';
import CatalogTransformer from '#app/inventory/transformers/catalog_transformer';
import { sampleKitchen } from '#app/welcome/sample_kitchen';
import SampleKitchenTransformer from '#app/welcome/transformers/sample_kitchen_transformer';
import { mcpResourceUrl } from '#config/mcp';
import { today } from '#core/dates';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { AccountDetailsQuery } from '#identity/queries/account_details_query';
import { OAuthConnectionsQuery } from '#identity/queries/oauth_connections_query';
import { catalogOptions } from '#inventory/domain/catalog';
import { DevicesQuery } from '#notifications/queries/devices_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class WelcomeController {
	constructor(
		private readonly accountDetails: AccountDetailsQuery,
		private readonly overview: HouseholdOverview,
		private readonly devices: DevicesQuery,
		private readonly oauthConnections: OAuthConnectionsQuery,
	) {}

	/**
	 * A guest is welcomed in the household they joined: the one this device opened last, when there are several.
	 */
	async render(ctx: HttpContext) {
		const { auth, householdId, i18n, inertia, memberHouseholds, session } = ctx;
		const user = auth.getUserOrFail();
		const joined = memberHouseholds.filter(({ isOwn }) => !isOwn);
		const shown = joined.find(({ id }) => id === householdId.toString()) ?? joined.at(0);

		const [account, overview, devices, connections] = await Promise.all([
			this.accountDetails.execute(user),
			this.overview.execute({ auth, householdId: shown ? HouseholdIdentifier.fromString(shown.id) : householdId }),
			this.devices.execute(user, { sessionId: currentSessionId(ctx) }),
			this.oauthConnections.execute(user),
		]);

		return inertia.render('welcome/show', {
			account: AccountDetailsTransformer.transform(account),
			overview,
			// SAFETY: only CreateInvitationLinkController flashes this key, with the address it made.
			invitationLink: session.flashMessages.get('invitationLink') as string | undefined,
			isThisDeviceNotified: devices.some((device) => device.isCurrent && device.isNotified),
			oauthConnections: OAuthConnectionTransformer.transform(connections),
			mcpUrl: mcpResourceUrl,
			sample: SampleKitchenTransformer.transform(sampleKitchen(i18n, today(user.timeZone))),
			catalog: CatalogTransformer.transform(catalogOptions()),
		});
	}
}
