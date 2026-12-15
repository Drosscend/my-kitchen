import { inject } from '@adonisjs/core'
import { RemoveShoppingItems } from '#inventory/actions/remove_shopping_items'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class RemoveShoppingItemController {
  constructor(private readonly removeShoppingItems: RemoveShoppingItems) {}

  /**
   * Back to the page it came from: the pantry offers to undo an automatic
   * addition.
   */
  async execute({ response, auth, params }: HttpContext) {
    await this.removeShoppingItems.execute({
      userId: auth.getUserOrFail().getIdentifier(),
      ids: [params.id],
    })

    return response.redirect().back()
  }
}
