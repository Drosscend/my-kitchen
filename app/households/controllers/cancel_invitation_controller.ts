import { inject } from '@adonisjs/core'
import { householdErrorMessages } from '#app/households/error_messages'
import { CancelInvitation } from '#households/actions/cancel_invitation'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class CancelInvitationController {
  constructor(private readonly cancelInvitation: CancelInvitation) {}

  async execute({ params, response, auth, householdId, session }: HttpContext) {
    const result = await this.cancelInvitation.execute({
      householdId,
      actorId: auth.getUserOrFail().getIdentifier(),
      invitationId: params.id,
    })

    if (!result.ok) {
      session.flash('error', householdErrorMessages[result.error.type])
      return response.redirect().back()
    }

    session.flash('success', 'Invitation annulée')
    return response.redirect().toRoute('households.show', { household: householdId.toString() })
  }
}
