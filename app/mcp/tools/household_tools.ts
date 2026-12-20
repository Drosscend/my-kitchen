import { z } from 'zod'
import { toolResult } from '#app/mcp/tool_result'
import type { HouseholdScope } from '#app/mcp/household_scope'
import type { McpServer } from '@modelcontextprotocol/server'

/**
 * The households the token's owner belongs to, so the assistant can name
 * one when a request could reach several.
 */
export function registerHouseholdTools(server: McpServer, households: HouseholdScope) {
  server.registerTool(
    'list_households',
    {
      title: 'Lister les foyers',
      description:
        "Liste les foyers de l'utilisateur : le sien, ouvert à l'inscription, et ceux qu'il a rejoints. Chaque foyer a son garde-manger, sa liste de courses et ses recettes. Quand il en a plusieurs et que la demande ne dit pas lequel, lui demander avant d'agir.",
      inputSchema: z.object({}),
      outputSchema: z.object({
        households: z.array(
          z.object({
            id: z.string(),
            name: z.string(),
            isOwn: z.boolean().describe("Le foyer ouvert à l'inscription de l'utilisateur"),
          })
        ),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async () =>
      toolResult({
        households: households.households.map(({ id, name, isOwn }) => ({ id, name, isOwn })),
      })
  )
}
