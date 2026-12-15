import { inject } from '@adonisjs/core'
import vine from '@vinejs/vine'
import { shoppingErrorMessages } from '#app/inventory/error_messages'
import { expiryFields, ingredientFields } from '#app/inventory/validators'
import { RemoveShoppingItems } from '#inventory/actions/remove_shopping_items'
import { StorePurchases } from '#inventory/actions/store_purchases'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class StorePurchasesController {
  static readonly validator = vine.create({
    purchases: vine.array(
      vine.object({
        id: vine.string(),
        quantity: vine.number().positive(),
        unit: ingredientFields.unit,
        category: ingredientFields.category,
        expiresOn: expiryFields.expiresOn,
      })
    ),
    discarded: vine.array(vine.string()),
  })

  constructor(
    private readonly storePurchases: StorePurchases,
    private readonly removeShoppingItems: RemoveShoppingItems
  ) {}

  async execute({ request, response, auth, session }: HttpContext) {
    const userId = auth.getUserOrFail().getIdentifier()
    const { purchases, discarded } = await request.validateUsing(StorePurchasesController.validator)
    const result = await this.storePurchases.execute({ userId, purchases })

    if (!result.ok) {
      session.flash('error', shoppingErrorMessages[result.error.type])
      return response.redirect().toRoute('shopping.index')
    }

    await this.removeShoppingItems.execute({ userId, ids: discarded })

    if (result.value.length > 0) {
      session.flash(
        'success',
        result.value.length > 1
          ? `${result.value.length} produits rangés dans l'inventaire`
          : `1 produit rangé dans l'inventaire`
      )
      session.flash('event', { name: 'purchases-store', data: { count: result.value.length } })
    }

    return response.redirect().toRoute('shopping.index')
  }
}
