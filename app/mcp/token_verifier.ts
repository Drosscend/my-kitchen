import app from '@adonisjs/core/services/app';
import { OAuthError, OAuthErrorCode, type OAuthTokenVerifier } from '@modelcontextprotocol/server';
import { oauthProvider } from '#app/oauth/provider';
import { mcpResourceUrl } from '#config/mcp';
import { RecordOAuthConnectionUse } from '#identity/actions/record_oauth_connection_use';

/**
 * Checks an access token against the authorization server storage: it
 * must exist, be unexpired, have been issued for the MCP endpoint and
 * belong to a connection nobody revoked.
 */
export const mcpTokenVerifier: OAuthTokenVerifier = {
	async verifyAccessToken(token) {
		const accessToken = await oauthProvider.AccessToken.find(token);

		const accountId = accessToken?.accountId;
		const clientId = accessToken?.clientId;
		const grantId = accessToken?.grantId;
		const isFromConnection = accountId && clientId && grantId;

		if (!isFromConnection || accessToken?.aud !== mcpResourceUrl) {
			throw new OAuthError(OAuthErrorCode.InvalidToken, 'Invalid access token');
		}

		const recordUse = await app.container.make(RecordOAuthConnectionUse);
		const recorded = await recordUse.execute({ grantId });

		if (!recorded.ok) {
			throw new OAuthError(OAuthErrorCode.InvalidToken, 'Invalid access token');
		}

		return {
			token,
			clientId,
			scopes: accessToken.scope?.split(' ') ?? [],
			expiresAt: accessToken.exp,
			resource: new URL(mcpResourceUrl),
			extra: { userId: accountId },
		};
	},
};
