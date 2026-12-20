import { inject } from '@adonisjs/core'
import { householdErrorMessages } from '#app/households/error_messages'
import { JoinHousehold } from '#households/actions/join_household'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * Joins a household from its invitation link, or from an invitation the
 * account page shows.
 */
@inject()
export default class JoinHouseholdController {
  constructor(private readonly joinHousehold: JoinHousehold) {}

  async execute({ params, response, auth, session }: HttpContext) {
    const user = auth.getUserOrFail()
    const result = await this.joinHousehold.execute(
      params.token ? { user, token: params.token } : { user, invitationId: params.id }
    )

    if (!result.ok) {
      session.flash('error', householdErrorMessages[result.error.type])
      return response.redirect().back()
    }

    session.flash('success', 'Bienvenue dans le foyer')
    return response.redirect().toRoute('inventory.index', { household: result.value.toString() })
  }
}
