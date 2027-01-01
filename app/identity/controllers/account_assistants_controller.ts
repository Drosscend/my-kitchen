import { inject } from '@adonisjs/core';
import { AccountMenu } from '#app/identity/account_menu';
import OAuthConnectionTransformer from '#app/identity/transformers/oauth_connection_transformer';
import { mcpResourceUrl } from '#config/mcp';
import { OAuthConnectionsQuery } from '#identity/queries/oauth_connections_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AccountAssistantsController {
	constructor(
		private readonly menu: AccountMenu,
		private readonly oauthConnections: OAuthConnectionsQuery,
	) {}

	async render(ctx: HttpContext) {
		const [menu, connections] = await Promise.all([
			this.menu.execute(ctx),
			this.oauthConnections.execute(ctx.auth.getUserOrFail()),
		]);

		return ctx.inertia.render('account/assistants', {
			menu,
			oauthConnections: OAuthConnectionTransformer.transform(connections),
			mcpUrl: mcpResourceUrl,
		});
	}
}
