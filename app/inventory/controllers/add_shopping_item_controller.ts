import { inject } from '@adonisjs/core'
import vine from '@vinejs/vine'
import { shoppingErrorMessages } from '#app/inventory/error_messages'
import { ingredientFields } from '#app/inventory/validators'
import { AddShoppingItems } from '#inventory/actions/add_shopping_items'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class AddShoppingItemController {
  static readonly validator = vine.create({
    name: ingredientFields.name,
    state: ingredientFields.state.optional(),
  })

  constructor(private readonly addShoppingItems: AddShoppingItems) {}

  /**
   * Back to the page it came from: the list, or an ingredient of the pantry.
   */
  async execute({ request, response, auth, session }: HttpContext) {
    const item = await request.validateUsing(AddShoppingItemController.validator)
    const result = await this.addShoppingItems.execute({
      userId: auth.getUserOrFail().getIdentifier(),
      items: [item],
    })

    if (result.ok) {
      const isAdded = result.value.added.length > 0
      const [{ id, name }] = isAdded ? result.value.added : result.value.alreadyListed
      session.flash('listed', { id, name, isAdded })
      session.flash('event', { name: 'shopping-item-add' })
    } else {
      session.flash('error', shoppingErrorMessages[result.error.type])
    }

    return response.redirect().back()
  }
}
