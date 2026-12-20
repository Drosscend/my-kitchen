import { inject } from '@adonisjs/core'
import vine from '@vinejs/vine'
import { ingredientErrorMessages } from '#app/inventory/error_messages'
import { AdjustIngredientQuantity } from '#inventory/actions/adjust_ingredient_quantity'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class AdjustIngredientQuantityController {
  static readonly validator = vine.create({
    delta: vine.number(),
  })

  constructor(private readonly adjustIngredientQuantity: AdjustIngredientQuantity) {}

  async execute({ request, response, householdId, session, params }: HttpContext) {
    const { delta } = await request.validateUsing(AdjustIngredientQuantityController.validator)
    const result = await this.adjustIngredientQuantity.execute({
      householdId,
      id: params.id,
      delta,
    })

    if (!result.ok) {
      session.flash('error', ingredientErrorMessages[result.error.type])
    } else if (result.value.listed) {
      const { id, name } = result.value.listed
      session.flash('listed', { id, name, isAdded: true })
    }

    return response.redirect().toRoute('inventory.index', { household: params.household })
  }
}
