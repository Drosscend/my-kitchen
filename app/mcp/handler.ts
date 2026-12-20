import app from '@adonisjs/core/services/app'
import logger from '@adonisjs/core/services/logger'
import { toNodeHandler } from '@modelcontextprotocol/node'
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server'
import { HouseholdScope } from '#app/mcp/household_scope'
import { registerHouseholdTools } from '#app/mcp/tools/household_tools'
import { registerInventoryTools } from '#app/mcp/tools/inventory_tools'
import { registerRecipeTools } from '#app/mcp/tools/recipe_tools'
import { registerShoppingTools } from '#app/mcp/tools/shopping_tools'
import { appUrl } from '#config/app'
import { MemberHouseholdsQuery } from '#households/queries/member_households_query'
import { UserIdentifier } from '#identity/domain/user_identifier'

/**
 * One stateless handler for the process. Every request builds a server
 * bound to the token's owner, carried in the auth `extra.userId`, and to
 * every household they belong to.
 */
const mcpHandler = createMcpHandler(
  async ({ authInfo }) => {
    const owner = authInfo?.extra?.userId

    if (!owner) {
      throw new Error('The MCP handler only serves authenticated requests')
    }

    const userId = UserIdentifier.fromString(String(owner))
    const memberHouseholds = await app.container.make(MemberHouseholdsQuery)
    const households = new HouseholdScope(await memberHouseholds.execute(userId))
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
      }
    )
    registerHouseholdTools(server, households)
    await registerInventoryTools(server, households)
    await registerShoppingTools(server, households)
    await registerRecipeTools(server, households)

    return server
  },
  {
    legacy: 'stateless',
    onerror: (error) => logger.error({ err: error }, 'mcp handler error'),
  }
)

export const mcpNodeHandler = toNodeHandler(mcpHandler, {
  onerror: (error) => logger.error({ err: error }, 'mcp adapter error'),
})
