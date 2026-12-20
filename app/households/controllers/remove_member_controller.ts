import { inject } from '@adonisjs/core'
import { householdErrorMessages } from '#app/households/error_messages'
import { RemoveMember } from '#households/actions/remove_member'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class RemoveMemberController {
  constructor(private readonly removeMember: RemoveMember) {}

  async execute({ params, response, auth, householdId, session }: HttpContext) {
    const result = await this.removeMember.execute({
      householdId,
      actorId: auth.getUserOrFail().getIdentifier(),
      memberId: params.id,
    })

    if (!result.ok) {
      session.flash('error', householdErrorMessages[result.error.type])
      return response.redirect().back()
    }

    session.flash('success', 'Membre retiré du foyer')
    return response.redirect().toRoute('households.show', { household: householdId.toString() })
  }
}
