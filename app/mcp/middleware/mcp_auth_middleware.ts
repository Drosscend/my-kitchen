import { inject } from '@adonisjs/core';
import {
	bearerAuthChallengeResponse,
	OAuthError,
	OAuthErrorCode,
	verifyBearerToken,
} from '@modelcontextprotocol/server';
import { protectedResourceMetadataUrl } from '#app/mcp/protected_resource';
import { mcpTokenVerifier } from '#app/mcp/token_verifier';
import { MCP_SCOPE } from '#app/oauth/provider';
import { UserIdentifier } from '#identity/domain/user_identifier';
import { UserRepository } from '#identity/repositories/user_repository';
import type { User } from '#identity/domain/user';
import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';

declare module '@adonisjs/core/http' {
	interface HttpContext {
		/**
		 * The owner of the access token, set by the MCP auth middleware.
		 */
		tokenOwner: User;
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
 * The owner is read afresh, so a token never outlives its account.
 */
@inject()
export default class McpAuthMiddleware {
	constructor(private readonly users: UserRepository) {}

	async handle(ctx: HttpContext, next: NextFn) {
		const { request, response } = ctx;

		try {
			const auth = await verifyBearerToken(request.header('authorization'), bearerAuth);
			const owner = await this.users.findUserById(UserIdentifier.fromString(String(auth.extra?.userId)));

			if (!owner) {
				throw new OAuthError(OAuthErrorCode.InvalidToken, 'Invalid access token');
			}

			ctx.tokenOwner = owner;
		} catch (error) {
			const challenge = bearerAuthChallengeResponse(error, bearerAuth);
			challenge.headers.forEach((value, name) => response.header(name, value));

			const body = await challenge.text();

			return response.status(challenge.status).send(body);
		}

		return next();
	}
}
