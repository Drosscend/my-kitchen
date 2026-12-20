import { inject } from '@adonisjs/core'
import { householdErrorMessages } from '#app/households/error_messages'
import { LeaveHousehold } from '#households/actions/leave_household'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class LeaveHouseholdController {
  constructor(private readonly leaveHousehold: LeaveHousehold) {}

  async execute({ response, auth, householdId, session }: HttpContext) {
    const result = await this.leaveHousehold.execute({
      householdId,
      userId: auth.getUserOrFail().getIdentifier(),
    })

    if (!result.ok) {
      session.flash('error', householdErrorMessages[result.error.type])
      return response.redirect().back()
    }

    session.flash('success', 'Tu as quitté le foyer')
    return response.redirect().toRoute('account.show')
  }
}
