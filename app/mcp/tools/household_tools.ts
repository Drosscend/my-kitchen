import vine from '@vinejs/vine';
import { z } from 'zod';
import { toolSchema, type McpToolbox } from '#app/mcp/toolbox';

/**
 * The household a tool works on, among those of the token's owner.
 */
export const householdField = z
	.string()
	.optional()
	.describe("L'id du foyer, donné par list_households. Facultatif quand l'utilisateur n'a qu'un foyer.");

/**
 * The households the token's owner belongs to, so the assistant can name
 * one when a request could reach several.
 */
export function registerHouseholdTools(toolbox: McpToolbox) {
	toolbox.server.registerTool(
		'list_households',
		{
			title: 'Lister les foyers',
			description:
				"Liste les foyers de l'utilisateur : le sien, ouvert à l'inscription, et ceux qu'il a rejoints. Chaque foyer a son garde-manger, sa liste de courses et ses recettes. Quand il en a plusieurs et que la demande ne dit pas lequel, lui demander avant d'agir.",
			inputSchema: toolSchema(vine.create({})),
			outputSchema: toolSchema(
				vine.create({
					households: vine.array(
						vine.object({
							id: vine.string(),
							name: vine.string(),
							isOwn: vine
								.boolean({ strict: true })
								.meta({ description: "Le foyer ouvert à l'inscription de l'utilisateur" }),
						}),
					),
				}),
			),
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		toolbox.guard(async () =>
			toolbox.result({ households: toolbox.households.map(({ id, name, isOwn }) => ({ id, name, isOwn })) }),
		),
	);
}
