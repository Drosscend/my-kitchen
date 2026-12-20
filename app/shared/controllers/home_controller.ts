import { mcpResourceUrl } from '#app/oauth/provider'
import { seo } from '#app/shared/seo'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * The landing page for visitors; a signed-in user goes straight to the pantry.
 */
export default class HomeController {
  render({ auth, inertia, response }: HttpContext) {
    if (auth.user) {
      return response.redirect().toRoute('households.section', { section: 'inventory' })
    }

    return inertia.render('home', {
      mcpUrl: mcpResourceUrl,
      seo: seo(
        'home',
        'Application d’inventaire garde-manger et recettes, avec Claude',
        'Application gratuite pour tenir l’inventaire de ton garde-manger avec les dates de péremption et ranger tes recettes. Se relie à Claude ou à ChatGPT.'
      ),
    })
  }
}
