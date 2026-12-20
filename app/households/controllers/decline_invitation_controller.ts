import { inject } from '@adonisjs/core'
import { householdErrorMessages } from '#app/households/error_messages'
import { DeclineInvitation } from '#households/actions/decline_invitation'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class DeclineInvitationController {
  constructor(private readonly declineInvitation: DeclineInvitation) {}

  async execute({ params, response, auth, session }: HttpContext) {
    const result = await this.declineInvitation.execute({
      user: auth.getUserOrFail(),
      invitationId: params.id,
    })

    if (!result.ok) {
      session.flash('error', householdErrorMessages[result.error.type])
      return response.redirect().back()
    }

    session.flash('success', 'Invitation refusée')
    return response.redirect().toRoute('account.show')
  }
}
