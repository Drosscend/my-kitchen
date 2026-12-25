import limiter from '@adonisjs/limiter/services/main';
import { OAUTH_DISCOVERY_PATHS, OAUTH_PREFIX, oauthProvider } from '#app/oauth/provider';
import { networkOf } from '#start/limiter';
import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';

const handleOAuthRequest = oauthProvider.callback();

const INTERACTION_PREFIX = `${OAUTH_PREFIX}/interaction/`;

/**
 * Registration is open to anyone and stores a client each time, and the router throttles do not run this early.
 */
const REGISTRATION_PATH = `${OAUTH_PREFIX}/register`;
const registrationLimiter = limiter.use({ requests: 30, duration: '1 hour' });

/**
 * oidc-provider matches its routes in any case, with or without a trailing slash.
 */
function isRegistration(path: string) {
	return path.toLowerCase().replace(/\/$/u, '') === REGISTRATION_PATH;
}

function servedByProvider(path: string) {
	return (
		OAUTH_DISCOVERY_PATHS.includes(path) ||
		(path.startsWith(`${OAUTH_PREFIX}/`) && !path.startsWith(INTERACTION_PREFIX))
	);
}

/**
 * oidc-provider reads the raw request body and answers on the Node objects, so it runs before the router.
 */
export default class OAuthProviderMiddleware {
	async handle({ request, response }: HttpContext, next: NextFn) {
		if (!servedByProvider(request.url())) {
			return next();
		}

		if (request.method() === 'POST' && isRegistration(request.url())) {
			await registrationLimiter.consume(`oauth_register_${networkOf(request.ip())}`);
		}

		await handleOAuthRequest(request.request, response.response);
	}
}
