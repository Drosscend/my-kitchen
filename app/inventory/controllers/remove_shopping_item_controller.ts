import { inject } from '@adonisjs/core'
import { RemoveShoppingItems } from '#inventory/actions/remove_shopping_items'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class RemoveShoppingItemController {
  constructor(private readonly removeShoppingItems: RemoveShoppingItems) {}

  /**
   * Back to the page it came from: the pantry offers to undo an automatic
   * addition, the list to put the item back.
   */
  async execute({ response, auth, session, params }: HttpContext) {
    const [removed] = await this.removeShoppingItems.execute({
      userId: auth.getUserOrFail().getIdentifier(),
      ids: [params.id],
    })

    if (removed) {
      session.flash('unlisted', {
        ingredientId: removed.ingredientId,
        name: removed.name,
        quantity: removed.quantity,
        unit: removed.unit,
        category: removed.category,
        state: removed.state,
        isInBasket: removed.isInBasket,
        createdAt: removed.createdAt.toISOString(),
      })
    }

    return response.redirect().back()
  }
}
