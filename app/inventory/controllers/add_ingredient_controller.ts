import { inject } from '@adonisjs/core'
import vine from '@vinejs/vine'
import { ingredientErrorMessages } from '#app/inventory/error_messages'
import { expiryFields, ingredientFields } from '#app/inventory/validators'
import { AddIngredient } from '#inventory/actions/add_ingredient'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class AddIngredientController {
  static readonly validator = vine.create({
    ...ingredientFields,
    quantity: vine.number().positive(),
    ...expiryFields,
  })

  constructor(private readonly addIngredient: AddIngredient) {}

  async execute({ request, response, householdId, session, params }: HttpContext) {
    const fields = await request.validateUsing(AddIngredientController.validator)
    const result = await this.addIngredient.execute({
      householdId,
      ...fields,
    })

    if (result.ok) {
      session.flash('stored', { id: result.value.id })
      session.flash('event', { name: 'ingredient-add' })
    } else {
      session.flash('error', ingredientErrorMessages[result.error.type])
    }

    return response.redirect().toRoute('inventory.index', { household: params.household })
  }
}
