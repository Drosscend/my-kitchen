import vine from '@vinejs/vine';
import { toolSchema, type McpToolbox } from '#app/mcp/toolbox';

export function registerHouseholdTools(toolbox: McpToolbox) {
	toolbox.server.registerTool(
		'list_households',
		{
			title: toolbox.i18n.t('tools.list_households'),
			description:
				'Lists the households of the user: their own, opened at sign-up, and those they joined. Each household has its pantry, its shopping list and its recipes. When there are several and the request does not say which, ask before acting.',
			inputSchema: toolSchema(vine.create({})),
			outputSchema: toolSchema(
				vine.create({
					households: vine.array(
						vine.object({
							id: vine.string(),
							name: vine.string(),
							isOwn: vine
								.boolean({ strict: true })
								.meta({ description: 'The household opened when the user signed up' }),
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
