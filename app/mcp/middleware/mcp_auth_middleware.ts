import { bearerAuthChallengeResponse, verifyBearerToken } from '@modelcontextprotocol/server';
import { protectedResourceMetadataUrl } from '#app/mcp/protected_resource';
import { mcpTokenVerifier } from '#app/mcp/token_verifier';
import { MCP_SCOPE } from '#app/oauth/provider';
import { UserIdentifier } from '#identity/domain/user_identifier';
import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';

declare module '@adonisjs/core/http' {
	interface HttpContext {
		/**
		 * The owner of the access token, set by the MCP auth middleware.
		 */
		tokenOwnerId: UserIdentifier;
	}
}

const bearerAuth = {
	verifier: mcpTokenVerifier,
	requiredScopes: [MCP_SCOPE],
	resourceMetadataUrl: protectedResourceMetadataUrl,
};

/**
 * OAuth access tokens only: the 401 points the client at the protected
 * resource metadata, from which it discovers the authorization server.
 */
export default class McpAuthMiddleware {
	async handle(ctx: HttpContext, next: NextFn) {
		const { request, response } = ctx;
		let auth;

		try {
			auth = await verifyBearerToken(request.header('authorization'), bearerAuth);
		} catch (error) {
			const challenge = bearerAuthChallengeResponse(error, bearerAuth);
			challenge.headers.forEach((value, name) => response.header(name, value));

			const body = await challenge.text();

			return response.status(challenge.status).send(body);
		}

		ctx.tokenOwnerId = UserIdentifier.fromString(String(auth.extra?.userId));

		return next();
	}
}
