import { createHash } from 'node:crypto'
import { symbols } from '@adonisjs/auth'
import { inject } from '@adonisjs/core'
import { UserIdentifier } from '#identity/domain/user_identifier'
import { UserRepository } from '#identity/repositories/user_repository'
import type { User } from '#identity/domain/user'
import type { SessionGuardUser, SessionUserProviderContract } from '@adonisjs/auth/types/session'
import type { ApplicationService } from '@adonisjs/core/types'

function passwordFingerprint(user: User) {
  return createHash('sha256')
    .update(user.passwordHash ?? '')
    .digest('base64url')
}

/**
 * The session stores the user id with a fingerprint of the password hash:
 * a new password ends every session opened with the previous one.
 */
@inject()
class SessionKyselyUserProvider implements SessionUserProviderContract<User> {
  declare [symbols.PROVIDER_REAL_USER]: User

  constructor(private readonly users: UserRepository) {}

  async createUserForGuard(user: User): Promise<SessionGuardUser<User>> {
    return { getId: () => `${user.id}.${passwordFingerprint(user)}`, getOriginal: () => user }
  }

  async findById(sessionKey: string) {
    const [id, fingerprint] = sessionKey.split('.')
    const user =
      id && fingerprint ? await this.users.findUserById(UserIdentifier.fromString(id)) : null

    if (!user || passwordFingerprint(user) !== fingerprint) {
      return null
    }

    return this.createUserForGuard(user)
  }
}

export function makeSessionKyselyUserProvider(app: ApplicationService) {
  return app.container.make(SessionKyselyUserProvider)
}
