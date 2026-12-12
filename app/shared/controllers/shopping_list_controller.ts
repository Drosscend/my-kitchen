import { seo } from '#app/shared/seo'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * The page that presents the shopping list to visitors.
 */
export default class ShoppingListController {
  render({ inertia }: HttpContext) {
    return inertia.render('features/shopping', {
      seo: seo(
        '/shopping-list',
        'Application de liste de courses reliée à ton garde-manger',
        'Un produit terminé s’ajoute tout seul à ta liste de courses, triée par rayon. Au retour, tes achats passent dans l’inventaire avec leur date. Application gratuite.'
      ),
    })
  }
}
