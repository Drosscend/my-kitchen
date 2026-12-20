import { inject } from '@adonisjs/core'
import { householdErrorMessages } from '#app/households/error_messages'
import { CreateInvitationLink } from '#households/actions/create_invitation_link'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class CreateInvitationLinkController {
  constructor(private readonly createInvitationLink: CreateInvitationLink) {}

  async execute({ response, auth, householdId, session }: HttpContext) {
    const result = await this.createInvitationLink.execute({
      householdId,
      inviterId: auth.getUserOrFail().getIdentifier(),
    })

    if (!result.ok) {
      session.flash('error', householdErrorMessages[result.error.type])
      return response.redirect().back()
    }

    // The page shows the link once: only its hash is kept.
    session.flash('invitationLink', result.value)
    return response.redirect().toRoute('households.show', { household: householdId.toString() })
  }
}
