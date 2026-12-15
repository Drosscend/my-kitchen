import { inject } from '@adonisjs/core'
import hash from '@adonisjs/core/services/hash'
import { err, ok, type Result } from '#core/result'
import {
  confirmCurrentPassword,
  validatePassword,
  type InvalidCredentialsError,
  type InvalidPasswordError,
} from '#identity/domain/password'
import { PasswordWriter } from '#identity/services/password_writer'
import type { User } from '#identity/domain/user'

export interface ChangePasswordParams {
  user: User
  /**
   * Required once the account has a password. An account created through
   * Google sets its first one without it.
   */
  currentPassword?: string
  password: string
}

export type ChangePasswordError = InvalidCredentialsError | InvalidPasswordError
export type ChangePasswordResult = Result<User, ChangePasswordError>

@inject()
export class ChangePassword {
  constructor(private readonly passwords: PasswordWriter) {}

  async execute(params: ChangePasswordParams): Promise<ChangePasswordResult> {
    const credentials = await confirmCurrentPassword(params.user, params.currentPassword)

    if (!credentials.ok) {
      return err(credentials.error)
    }

    const password = validatePassword(params.password)

    if (!password.ok) {
      return err(password.error)
    }

    const userId = params.user.getIdentifier()
    const passwordHash = await hash.make(password.value)

    const user = await this.passwords.replace(userId, passwordHash)
    await this.passwords.announce(user)
    return ok(user)
  }
}
