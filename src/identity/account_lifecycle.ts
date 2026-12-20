import type { User } from '#identity/domain/user'
import type { UserIdentifier } from '#identity/domain/user_identifier'

/**
 * The creation and the deletion of an account, announced inside the
 * transaction that makes them: what other capabilities keep for an
 * account commits or fails with it.
 */
export interface AccountCreated {
  user: User
}

export interface AccountDeleted {
  userId: UserIdentifier
}

declare module '@adonisjs/core/types' {
  interface EventsList {
    'account:created': AccountCreated
    'account:deleted': AccountDeleted
  }
}
