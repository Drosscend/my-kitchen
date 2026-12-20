import { inject } from '@adonisjs/core'
import vine from '@vinejs/vine'
import { shoppingErrorMessages } from '#app/inventory/error_messages'
import { ingredientFields } from '#app/inventory/validators'
import { UpdateShoppingItem } from '#inventory/actions/update_shopping_item'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class UpdateShoppingItemController {
  static readonly validator = vine.create({
    quantity: vine.number().positive().optional(),
    unit: ingredientFields.unit.optional(),
    category: ingredientFields.category.optional(),
    state: ingredientFields.state.optional(),
    isInBasket: vine.boolean().optional(),
  })

  constructor(private readonly updateShoppingItem: UpdateShoppingItem) {}

  async execute({ request, response, householdId, session, params }: HttpContext) {
    const changes = await request.validateUsing(UpdateShoppingItemController.validator)
    const result = await this.updateShoppingItem.execute({
      householdId,
      id: params.id,
      changes,
    })

    if (!result.ok) {
      session.flash('error', shoppingErrorMessages[result.error.type])
    }

    return response.redirect().toRoute('shopping.index', { household: params.household })
  }
}
