import { mcpResourceUrl } from '#app/oauth/provider'
import { seo } from '#app/shared/seo'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * The page that presents the Claude and ChatGPT connector to visitors.
 */
export default class AiAssistantController {
  render({ inertia }: HttpContext) {
    return inertia.render('features/assistant', {
      mcpUrl: mcpResourceUrl,
      seo: seo(
        '/ai-assistant',
        'Ton garde-manger et tes recettes dans Claude ou ChatGPT',
        'Relie ton garde-manger à Claude ou à ChatGPT : ajoute tes courses d’une photo, demande une recette avec ce qui périme et laisse l’assistant mettre le stock à jour.'
      ),
    })
  }
}
