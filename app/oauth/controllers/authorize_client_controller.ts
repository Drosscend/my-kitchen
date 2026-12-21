import { inject } from '@adonisjs/core';
import { EXPIRED_AUTHORIZATION_MESSAGE, findPendingAuthorization } from '#app/oauth/interaction';
import { oauthProvider } from '#app/oauth/provider';
import { AuthorizeClient } from '#identity/actions/authorize_client';
import type { HttpContext } from '@adonisjs/core/http';

/**
 * The consent page of the authorization server: the logged in user
 * lets an assistant act on their kitchen through the MCP endpoint.
 */
@inject()
export default class AuthorizeClientController {
	constructor(private readonly authorizeClient: AuthorizeClient) {}

	async render(ctx: HttpContext) {
		const authorization = await findPendingAuthorization(ctx);

		if (!authorization) {
			ctx.session.flash('error', EXPIRED_AUTHORIZATION_MESSAGE);

			return ctx.response.redirect().toRoute('account.show');
		}

		return ctx.inertia.render('oauth/authorize', {
			uid: authorization.uid,
			clientName: authorization.clientName,
			redirectHost: authorization.redirectHost,
			isLocal: authorization.isLocal,
		});
	}

	async execute(ctx: HttpContext) {
		const authorization = await findPendingAuthorization(ctx);

		if (!authorization) {
			ctx.session.flash('error', EXPIRED_AUTHORIZATION_MESSAGE);

			return ctx.response.redirect().toRoute('account.show');
		}

		const user = ctx.auth.getUserOrFail();

		const grantId = await this.authorizeClient.execute(user, {
			clientId: authorization.clientId,
			clientName: authorization.clientName,
		});

		const redirectTo = await oauthProvider.interactionResult(
			ctx.request.request,
			ctx.response.response,
			{ login: { accountId: user.id }, consent: { grantId } },
			{ mergeWithLastSubmission: false },
		);

		return ctx.inertia.location(redirectTo);
	}
}
