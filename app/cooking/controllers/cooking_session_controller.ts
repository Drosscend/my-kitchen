import { inject } from '@adonisjs/core'
import CookingSessionTransformer from '#app/cooking/transformers/cooking_session_transformer'
import { CookingSessionQuery } from '#cooking/queries/cooking_session_query'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class CookingSessionController {
  constructor(private readonly cookingSessions: CookingSessionQuery) {}

  async render({ inertia, params, response }: HttpContext) {
    const session = await this.cookingSessions.execute(params.code)

    if (!session) {
      response.status(404)
      return inertia.render('errors/not_found', {})
    }

    return inertia.render('cook/show', {
      session: CookingSessionTransformer.transform(session),
    })
  }
}
