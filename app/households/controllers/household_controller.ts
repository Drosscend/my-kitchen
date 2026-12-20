import { inject } from '@adonisjs/core'
import HouseholdDetailsTransformer from '#app/households/transformers/household_details_transformer'
import ExpiryWarningTransformer from '#app/inventory/transformers/expiry_warning_transformer'
import { HouseholdDetailsQuery } from '#households/queries/household_details_query'
import { ExpiryWarningsQuery } from '#inventory/queries/expiry_warnings_query'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * The page of a household: its name, its members, its invitations and
 * its expiry warnings, which only its creator changes.
 */
@inject()
export default class HouseholdController {
  constructor(
    private readonly householdDetails: HouseholdDetailsQuery,
    private readonly expiryWarnings: ExpiryWarningsQuery
  ) {}

  async render({ auth, inertia, householdId, session }: HttpContext) {
    const user = auth.getUserOrFail()
    const [household, warnings] = await Promise.all([
      this.householdDetails.execute(householdId),
      this.expiryWarnings.execute(householdId),
    ])

    return inertia.render('households/show', {
      details: HouseholdDetailsTransformer.transform(household),
      canManage: household.creatorId === user.id,
      expiryWarnings: ExpiryWarningTransformer.transform(warnings),
      // SAFETY: only CreateInvitationLinkController flashes this key, with the address it made.
      invitationLink: session.flashMessages.get('invitationLink') as string | undefined,
    })
  }
}
