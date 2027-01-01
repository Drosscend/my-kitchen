import { urlFor } from '@adonisjs/core/services/url_builder';
import { findPendingAuthorization } from '#app/oauth/interaction';
import { oauthProvider } from '#app/oauth/provider';
import { OperationRefused } from '#app/shared/exceptions/operation_refused';
import type { HttpContext } from '@adonisjs/core/http';

export default class DenyClientController {
	async execute(ctx: HttpContext) {
		const authorization = await findPendingAuthorization(ctx);

		if (!authorization) {
			throw new OperationRefused({ type: 'authorization_expired' }, urlFor('account.assistants.show'));
		}

		const redirectTo = await oauthProvider.interactionResult(
			ctx.request.request,
			ctx.response.response,
			{ error: 'access_denied', error_description: 'The user refused the authorization' },
			{ mergeWithLastSubmission: false },
		);

		return ctx.inertia.location(redirectTo);
	}
}
