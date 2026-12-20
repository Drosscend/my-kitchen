import { inject } from '@adonisjs/core'
import vine from '@vinejs/vine'
import { identityErrorMessages } from '#app/identity/error_messages'
import { nameField } from '#app/identity/validators'
import { UpdateProfile } from '#identity/actions/update_profile'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class UpdateProfileController {
  static readonly validator = vine.create({
    name: nameField,
  })

  constructor(private readonly updateProfile: UpdateProfile) {}

  async execute({ request, response, auth, session }: HttpContext) {
    const params = await request.validateUsing(UpdateProfileController.validator)
    const result = await this.updateProfile.execute({
      user: auth.getUserOrFail(),
      name: params.name,
    })

    if (!result.ok) {
      session.flash('error', identityErrorMessages[result.error.type])
      return response.redirect().toRoute('account.show')
    }

    session.flash('success', 'Profil enregistré')
    return response.redirect().toRoute('account.show')
  }
}
