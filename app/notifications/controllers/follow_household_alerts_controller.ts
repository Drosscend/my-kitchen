import { inject } from '@adonisjs/core'
import vine from '@vinejs/vine'
import { notificationErrorMessages } from '#app/notifications/error_messages'
import { HouseholdIdentifier } from '#households/domain/household_identifier'
import { FollowHouseholdAlerts } from '#notifications/actions/follow_household_alerts'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class FollowHouseholdAlertsController {
  static readonly validator = vine.create({
    isFollowed: vine.boolean(),
  })

  constructor(private readonly followHouseholdAlerts: FollowHouseholdAlerts) {}

  async execute({ params, request, response, auth, session }: HttpContext) {
    const { isFollowed } = await request.validateUsing(FollowHouseholdAlertsController.validator)
    const result = await this.followHouseholdAlerts.execute({
      userId: auth.getUserOrFail().getIdentifier(),
      householdId: HouseholdIdentifier.fromString(params.household),
      isFollowed,
    })

    if (!result.ok) {
      session.flash('error', notificationErrorMessages[result.error.type])
      return response.redirect().back()
    }

    session.flash('success', 'Notifications mises à jour')
    return response.redirect().toRoute('households.show', { household: params.household })
  }
}
