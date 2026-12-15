import { seo } from '#app/shared/seo'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * The page that presents the shopping list to visitors.
 */
export default class ShoppingListController {
  render({ inertia }: HttpContext) {
    return inertia.render('features/shopping', {
      seo: seo(
        'features.shopping',
        'Application de liste de courses reliée à ton garde-manger',
        'Application gratuite : les produits terminés et les ingrédients d’une recette rejoignent ta liste de courses, triée par rayon, puis tes achats passent dans l’inventaire.'
      ),
    })
  }
}
