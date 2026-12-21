import { inject } from '@adonisjs/core';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import { McpToolbox } from '#app/mcp/toolbox';
import { registerHouseholdTools } from '#app/mcp/tools/household_tools';
import { registerInventoryTools } from '#app/mcp/tools/inventory_tools';
import { registerRecipeTools } from '#app/mcp/tools/recipe_tools';
import { registerShoppingTools } from '#app/mcp/tools/shopping_tools';
import { withStorableTexts } from '#app/shared/storable_texts';
import { appUrl } from '#config/app';
import { MemberHouseholdsQuery } from '#households/queries/member_households_query';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class McpController {
	constructor(private readonly memberHouseholds: MemberHouseholdsQuery) {}

	/**
	 * Each request gets a server of its own, holding the tools of the
	 * token's owner. The SDK adapter writes the response on the Node objects
	 * itself, so the controller returns nothing.
	 */
	async execute(ctx: HttpContext) {
		const { logger, request, tokenOwner } = ctx;

		const handler = createMcpHandler(
			async () => {
				const households = await this.memberHouseholds.execute(tokenOwner.getIdentifier());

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

		await nodeHandler(request.request, request.response, withStorableTexts(request.body()));
	}
}
