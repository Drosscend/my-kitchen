import { inject } from '@adonisjs/core'
import vine from '@vinejs/vine'
import { householdErrorMessages } from '#app/households/error_messages'
import { RenameHousehold } from '#households/actions/rename_household'
import { MAX_HOUSEHOLD_NAME_LENGTH } from '#households/domain/household'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class RenameHouseholdController {
  static readonly validator = vine.create({
    name: vine.string().trim().maxLength(MAX_HOUSEHOLD_NAME_LENGTH),
  })

  constructor(private readonly renameHousehold: RenameHousehold) {}

  async execute({ request, response, auth, householdId, session }: HttpContext) {
    const { name } = await request.validateUsing(RenameHouseholdController.validator)
    const result = await this.renameHousehold.execute({
      householdId,
      actorId: auth.getUserOrFail().getIdentifier(),
      name,
    })

    if (!result.ok) {
      if (result.error.type === 'invalid_household_name') {
        session.flashInputErrors({ name: householdErrorMessages[result.error.type] })
      } else {
        session.flash('error', householdErrorMessages[result.error.type])
      }
      return response.redirect().back()
    }

    session.flash('success', 'Nom du foyer enregistré')
    return response.redirect().toRoute('households.show', { household: householdId.toString() })
  }
}
