import { inject } from '@adonisjs/core'
import vine from '@vinejs/vine'
import { shoppingErrorMessages } from '#app/inventory/error_messages'
import { ingredientFields } from '#app/inventory/validators'
import { RestoreShoppingItem } from '#inventory/actions/restore_shopping_item'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class RestoreShoppingItemController {
  static readonly validator = vine.create({
    ingredientId: vine.string().nullable(),
    name: ingredientFields.name,
    quantity: vine.number().positive(),
    unit: ingredientFields.unit,
    category: ingredientFields.category,
    state: ingredientFields.state,
    isInBasket: vine.boolean(),
    createdAt: vine.date({ formats: ['iso8601'] }),
  })

  constructor(private readonly restoreShoppingItem: RestoreShoppingItem) {}

  async execute({ request, response, householdId, session, params }: HttpContext) {
    const item = await request.validateUsing(RestoreShoppingItemController.validator)
    const result = await this.restoreShoppingItem.execute({
      householdId,
      item,
    })

    if (result.ok) {
      const { item: restored, isRestored } = result.value
      session.flash('listed', { id: restored.id, name: restored.name, isAdded: isRestored })
    } else {
      session.flash('error', shoppingErrorMessages[result.error.type])
    }

    return response.redirect().toRoute('shopping.index', { household: params.household })
  }
}
