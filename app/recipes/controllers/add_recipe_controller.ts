import { inject } from '@adonisjs/core'
import { invalidRecipeMessage } from '#app/recipes/error_messages'
import { recipeValidator } from '#app/recipes/validators'
import { AddRecipe } from '#recipes/actions/add_recipe'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class AddRecipeController {
  constructor(private readonly addRecipe: AddRecipe) {}

  async execute({ request, response, session, householdId, params }: HttpContext) {
    const content = await request.validateUsing(recipeValidator)
    const result = await this.addRecipe.execute({
      householdId,
      content,
    })

    if (!result.ok) {
      session.flash('error', invalidRecipeMessage(result.error))
      return response.redirect().back()
    }

    session.flash('success', 'Recette enregistrée')
    session.flash('event', { name: 'recipe-create' })
    return response
      .redirect()
      .toRoute('recipes.show', { household: params.household, id: result.value.id })
  }
}
