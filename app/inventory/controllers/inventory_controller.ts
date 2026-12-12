import { inject } from '@adonisjs/core'
import IngredientTransformer from '#app/inventory/transformers/ingredient_transformer'
import { catalogOptions } from '#inventory/domain/catalog'
import { COMMON_PRODUCTS } from '#inventory/domain/common_products'
import { InventoryQuery } from '#inventory/queries/inventory_query'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class InventoryController {
  constructor(private readonly inventory: InventoryQuery) {}

  /**
   * The browser writes the `pantry-welcome` cookie, in plain text, once the
   * welcome dialog is closed.
   */
  async render({ auth, inertia, request }: HttpContext) {
    const ingredients = await this.inventory.execute(auth.getUserOrFail().getIdentifier())

    return inertia.render('inventory/index', {
      ingredients: IngredientTransformer.transform(ingredients),
      catalog: catalogOptions(),
      commonProducts: inertia.once(() => COMMON_PRODUCTS),
      showWelcome:
        ingredients.length === 0 && !request.plainCookie('pantry-welcome', { encoded: false }),
    })
  }
}
