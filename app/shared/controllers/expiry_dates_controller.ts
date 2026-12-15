import { seo } from '#app/shared/seo'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * The page that presents expiry tracking and the morning digest to visitors.
 */
export default class ExpiryDatesController {
  render({ inertia }: HttpContext) {
    return inertia.render('features/expiry', {
      seo: seo(
        'features.expiry',
        'Application pour suivre les dates de péremption du frigo',
        'Note la DLC ou la DDM de chaque produit : ce qui périme remonte en haut, et un e-mail ou une notification te prévient le matin. Application gratuite.'
      ),
    })
  }
}
