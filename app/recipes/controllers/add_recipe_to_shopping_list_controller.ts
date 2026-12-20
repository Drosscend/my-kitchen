import { inject } from '@adonisjs/core'
import vine from '@vinejs/vine'
import { shoppingErrorMessages } from '#app/inventory/error_messages'
import { recipeErrorMessages } from '#app/recipes/error_messages'
import { AddRecipeToShoppingList } from '#recipes/actions/add_recipe_to_shopping_list'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class AddRecipeToShoppingListController {
  static readonly validator = vine.create({
    refs: vine.array(vine.string()).minLength(1),
  })

  constructor(private readonly addRecipeToShoppingList: AddRecipeToShoppingList) {}

  async execute({ request, response, session, params, householdId }: HttpContext) {
    const { refs } = await request.validateUsing(AddRecipeToShoppingListController.validator)
    const result = await this.addRecipeToShoppingList.execute({
      householdId,
      recipeId: params.id,
      refs,
    })

    if (result.ok) {
      const count = result.value.added.length
      session.flash(
        'success',
        count > 1
          ? `${count} articles ajoutés aux courses`
          : count === 1
            ? '1 article ajouté aux courses'
            : 'Tout est déjà dans la liste de courses'
      )
      session.flash('event', { name: 'recipe-shopping-add', data: { count } })
      return response
        .redirect()
        .toRoute('recipes.show', { household: params.household, id: params.id })
    }

    if (result.error.type === 'recipe_not_found') {
      session.flash('error', recipeErrorMessages.recipe_not_found)
      return response.redirect().toRoute('recipes.index', { household: params.household })
    }

    session.flash('error', shoppingErrorMessages[result.error.type])
    return response
      .redirect()
      .toRoute('recipes.show', { household: params.household, id: params.id })
  }
}
