import app from '@adonisjs/core/services/app'
import logger from '@adonisjs/core/services/logger'
import { toNodeHandler } from '@modelcontextprotocol/node'
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server'
import { registerInventoryTools } from '#app/mcp/tools/inventory_tools'
import { registerRecipeTools } from '#app/mcp/tools/recipe_tools'
import { registerShoppingTools } from '#app/mcp/tools/shopping_tools'
import { appUrl } from '#config/app'
import { OwnHouseholdQuery } from '#households/queries/own_household_query'
import { UserIdentifier } from '#identity/domain/user_identifier'

/**
 * One stateless handler for the process. Every request builds a server
 * bound to the token's owner, carried in the auth `extra.userId`, and to
 * the household it opened at sign-up.
 */
const mcpHandler = createMcpHandler(
  async ({ authInfo }) => {
    const owner = authInfo?.extra?.userId

    if (!owner) {
      throw new Error('The MCP handler only serves authenticated requests')
    }

    const userId = UserIdentifier.fromString(String(owner))
    const ownHousehold = await app.container.make(OwnHouseholdQuery)
    const householdId = await ownHousehold.execute(userId)
    const server = new McpServer({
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
    })
    await registerInventoryTools(server, householdId)
    await registerShoppingTools(server, householdId)
    await registerRecipeTools(server, householdId)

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
