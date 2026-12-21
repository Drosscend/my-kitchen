import { inject } from '@adonisjs/core';
import { toNodeHandler } from '@modelcontextprotocol/node';
import {
	bearerAuthChallengeResponse,
	createMcpHandler,
	McpServer,
	verifyBearerToken,
} from '@modelcontextprotocol/server';
import { protectedResourceMetadataUrl } from '#app/mcp/protected_resource';
import { mcpTokenVerifier } from '#app/mcp/token_verifier';
import { McpToolbox } from '#app/mcp/toolbox';
import { registerHouseholdTools } from '#app/mcp/tools/household_tools';
import { registerInventoryTools } from '#app/mcp/tools/inventory_tools';
import { registerRecipeTools } from '#app/mcp/tools/recipe_tools';
import { registerShoppingTools } from '#app/mcp/tools/shopping_tools';
import { MCP_SCOPE } from '#app/oauth/provider';
import { appUrl } from '#config/app';
import { MemberHouseholdsQuery } from '#households/queries/member_households_query';
import { UserIdentifier } from '#identity/domain/user_identifier';
import type { HttpContext } from '@adonisjs/core/http';

const bearerAuth = {
	verifier: mcpTokenVerifier,
	requiredScopes: [MCP_SCOPE],
	resourceMetadataUrl: protectedResourceMetadataUrl,
};

@inject()
export default class McpController {
	constructor(private readonly memberHouseholds: MemberHouseholdsQuery) {}

	/**
	 * OAuth access tokens only: the 401 points the client at the protected
	 * resource metadata, from which it discovers the authorization server.
	 * Each request then gets a server of its own, holding the tools of the
	 * token's owner. The SDK adapter writes the response on the Node objects
	 * itself, so the controller returns nothing.
	 */
	async execute(ctx: HttpContext) {
		const { logger, request, response } = ctx;
		let auth;

		try {
			auth = await verifyBearerToken(request.header('authorization'), bearerAuth);
		} catch (error) {
			const challenge = bearerAuthChallengeResponse(error, bearerAuth);
			challenge.headers.forEach((value, name) => response.header(name, value));

			const body = await challenge.text();

			return response.status(challenge.status).send(body);
		}

		const userId = UserIdentifier.fromString(String(auth.extra?.userId));

		const handler = createMcpHandler(
			async () => {
				const households = await this.memberHouseholds.execute(userId);

				const server = new McpServer(
					{
						name: 'mon-garde-manger',
						title: 'Mon Garde-Manger',
						version: '1.0.0',
						websiteUrl: appUrl,
						icons: [
							{
								src: new URL('/favicon-192.png', appUrl).href,
								mimeType: 'image/png',
								sizes: ['192x192'],
							},
						],
					},
					{
						instructions:
							"Mon Garde-Manger tient le garde-manger, la liste de courses et les recettes de chaque foyer de l'utilisateur. Quand list_households en donne plusieurs et que la demande ne dit pas lequel, lui demander dans quel foyer agir, puis passer son id dans household.",
					},
				);

				const toolbox = new McpToolbox(server, ctx, households);

				registerHouseholdTools(toolbox);
				await registerInventoryTools(toolbox);
				await registerShoppingTools(toolbox);
				await registerRecipeTools(toolbox);

				return server;
			},
			{
				legacy: 'stateless',
				onerror: (error) => logger.error({ err: error }, 'mcp handler error'),
			},
		);

		const nodeHandler = toNodeHandler(handler, {
			onerror: (error) => logger.error({ err: error }, 'mcp adapter error'),
		});

		await nodeHandler(request.request, request.response, request.body());
	}
}
