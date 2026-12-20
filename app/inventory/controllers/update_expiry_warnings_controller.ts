import { inject } from '@adonisjs/core'
import vine from '@vinejs/vine'
import { householdErrorMessages } from '#app/households/error_messages'
import { UpdateExpiryWarnings } from '#inventory/actions/update_expiry_warnings'
import { INGREDIENT_CATEGORY_VALUES } from '#inventory/domain/catalog'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class UpdateExpiryWarningsController {
  static readonly validator = vine.create({
    warnings: vine.array(
      vine.object({
        category: vine.enum(INGREDIENT_CATEGORY_VALUES),
        perishable: vine.number().withoutDecimals().min(0).max(365).nullable(),
        shelfStable: vine.number().withoutDecimals().min(0).max(365).nullable(),
      })
    ),
  })

  constructor(private readonly updateExpiryWarnings: UpdateExpiryWarnings) {}

  async execute({ request, response, auth, householdId, session }: HttpContext) {
    const { warnings } = await request.validateUsing(UpdateExpiryWarningsController.validator)
    const result = await this.updateExpiryWarnings.execute({
      householdId,
      actorId: auth.getUserOrFail().getIdentifier(),
      warnings,
    })

    if (!result.ok) {
      session.flash('error', householdErrorMessages[result.error.type])
      return response.redirect().back()
    }

    session.flash('success', "Délais d'alerte enregistrés")
    return response.redirect().toRoute('households.show', { household: householdId.toString() })
  }
}
