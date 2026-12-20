import { BaseCommand, flags } from '@adonisjs/core/ace'
import { RegisterUser, type RegisterUserError } from '#identity/actions/register_user'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '#identity/domain/password'
import type { CommandOptions } from '@adonisjs/core/types/ace'

const errorMessages = {
  invalid_email_address: 'The email address is invalid',
  invalid_password: `The password must contain between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters`,
  email_already_taken: 'A user already exists for this email address',
  invalid_first_name: 'The first name is required',
} satisfies Record<RegisterUserError['type'], string>

export default class CreateUser extends BaseCommand {
  static commandName = 'create:user'
  static description = 'Create a user with an email and password, e-mail already confirmed'
  static options: CommandOptions = { startApp: true }

  @flags.string({ description: 'User first name' })
  declare name?: string

  @flags.string({ description: 'User email' })
  declare email?: string

  @flags.string({ description: 'User password' })
  declare password?: string

  async run() {
    const name = this.name ?? (await this.prompt.ask<string>('What is the user first name?'))
    const email = this.email ?? (await this.prompt.ask<string>('What is the user email?'))
    const password =
      this.password ?? (await this.prompt.secure<string>('What is the user password?'))
    const registerUser = await this.app.container.make(RegisterUser)
    const result = await registerUser.execute({
      name,
      email,
      password,
      isEmailVerified: true,
    })

    if (!result.ok) {
      this.logger.error(errorMessages[result.error.type])
      this.exitCode = 1
      return
    }

    this.logger.success(`User ${result.value.email} created successfully`)
    this.logger.info(`User ID: ${result.value.id}`)
  }
}
