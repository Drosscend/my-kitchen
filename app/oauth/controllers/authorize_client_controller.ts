import { inject } from '@adonisjs/core';
import { urlFor } from '@adonisjs/core/services/url_builder';
import { findPendingAuthorization } from '#app/oauth/interaction';
import { oauthProvider } from '#app/oauth/provider';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import { AuthorizeClient } from '#identity/actions/authorize_client';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class AuthorizeClientController {
	constructor(private readonly authorizeClient: AuthorizeClient) {}

	async render(ctx: HttpContext) {
		const authorization = await findPendingAuthorization(ctx);

		if (!authorization) {
			throw new OperationRefused({ type: 'authorization_expired' }, urlFor('account.assistants.show'));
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
			throw new OperationRefused({ type: 'authorization_expired' }, urlFor('account.assistants.show'));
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
