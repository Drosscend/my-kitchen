import { inject } from '@adonisjs/core'
import emitter from '@adonisjs/core/services/emitter'
import hash from '@adonisjs/core/services/hash'
import { err } from '#core/result'
import { EmailAddress, type InvalidEmailAddressError } from '#identity/domain/email_address'
import { validatePassword, type InvalidPasswordError } from '#identity/domain/password'
import { validateFirstName, type InvalidFirstNameError } from '#identity/domain/user'
import { UserIdentifier } from '#identity/domain/user_identifier'
import { UserRepository, type EmailAlreadyTakenError } from '#identity/repositories/user_repository'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { Result } from '#core/result'
import type { User } from '#identity/domain/user'

export interface RegisterUserParams {
  name: string
  email: string
  password: string
  /**
   * Accounts created from the command line skip the e-mail confirmation.
   */
  isEmailVerified: boolean
}

export type RegisterUserError =
  | EmailAlreadyTakenError
  | InvalidEmailAddressError
  | InvalidPasswordError
  | InvalidFirstNameError
export type RegisterUserResult = Result<User, RegisterUserError>

@inject()
export class RegisterUser {
  constructor(
    private readonly users: UserRepository,
    private readonly transactions: TransactionManager
  ) {}

  async execute(params: RegisterUserParams): Promise<RegisterUserResult> {
    const name = validateFirstName(params.name)

    if (!name.ok) {
      return err(name.error)
    }

    const email = EmailAddress.create(params.email)

    if (!email.ok) {
      return err(email.error)
    }

    const password = validatePassword(params.password)

    if (!password.ok) {
      return err(password.error)
    }

    const passwordHash = await hash.make(password.value)

    return this.transactions.run(async () => {
      const created = await this.users.createUser({
        id: UserIdentifier.generate(),
        name: name.value,
        email: email.value,
        passwordHash,
        googleId: null,
        emailVerifiedAt: params.isEmailVerified ? new Date() : null,
      })

      if (created.ok) {
        await emitter.emit('account:created', { user: created.value })
      }

      return created
    })
  }
}
