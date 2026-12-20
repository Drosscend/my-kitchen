import { inject } from '@adonisjs/core'
import vine from '@vinejs/vine'
import { cookingErrorMessages } from '#app/cooking/error_messages'
import { StartCookingSession } from '#cooking/actions/start_cooking_session'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class StartCookingSessionController {
  static readonly validator = vine.create({
    device: vine.string().url().maxLength(2048).nullable().optional(),
  })

  constructor(private readonly startCookingSession: StartCookingSession) {}

  async execute({ request, response, auth, session, params, householdId }: HttpContext) {
    const { device } = await request.validateUsing(StartCookingSessionController.validator)
    const result = await this.startCookingSession.execute({
      householdId,
      userId: auth.getUserOrFail().getIdentifier(),
      recipeId: params.id,
      device: device ?? null,
    })

    if (!result.ok) {
      session.flash('error', cookingErrorMessages[result.error.type])
      return response.redirect().toRoute('recipes.index', { household: params.household })
    }

    session.flash('event', { name: 'cooking-start' })
    return response.redirect().toRoute('cooking.show', { code: result.value })
  }
}
