import { seo } from '#app/shared/seo'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * The page that presents the recipe library and the cooking mode to visitors.
 */
export default class RecipeAppController {
  render({ inertia }: HttpContext) {
    return inertia.render('features/recipes', {
      seo: seo(
        '/recipe-app',
        'Application de recettes gratuite, avec mode cuisine partagé',
        'Range tes recettes dans une application gratuite : recherche par ingrédient, étapes avec leurs quantités, minuteurs et mode cuisine sur plusieurs écrans.'
      ),
    })
  }
}
