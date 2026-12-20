import { inject } from '@adonisjs/core'
import { formatInventoryMarkdown } from '#app/inventory/inventory_markdown'
import { InventoryQuery } from '#inventory/queries/inventory_query'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class InventoryMarkdownController {
  constructor(private readonly inventory: InventoryQuery) {}

  async execute({ householdId, response }: HttpContext) {
    const ingredients = await this.inventory.execute(householdId)

    return response.type('text/markdown').send(formatInventoryMarkdown(ingredients))
  }
}
