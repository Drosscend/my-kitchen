import { inject } from '@adonisjs/core'
import vine from '@vinejs/vine'
import { identityErrorMessages } from '#app/identity/error_messages'
import { DeleteAccount } from '#identity/actions/delete_account'
import type { HttpContext } from '@adonisjs/core/http'

@inject()
export default class DeleteAccountController {
  static readonly validator = vine.create({
    password: vine.string().optional(),
    email: vine.string().optional(),
  })

  constructor(private readonly deleteAccount: DeleteAccount) {}

  async execute({ request, response, auth, session }: HttpContext) {
    const params = await request.validateUsing(DeleteAccountController.validator)
    const result = await this.deleteAccount.execute({ user: auth.getUserOrFail(), ...params })

    if (!result.ok) {
      session.flashInputErrors({
        [result.error.type === 'invalid_credentials' ? 'password' : 'email']:
          identityErrorMessages[result.error.type],
      })
      return response.redirect().back()
    }

    await auth.use('web').logout()
    session.flash('success', 'Compte supprimé')
    return response.redirect().toRoute('session.create')
  }
}
