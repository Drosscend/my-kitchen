import type { User } from '#identity/domain/user'

/**
 * A change of an account its owner hears about at once, on every device,
 * in case it was not them.
 */
export type AccountAlert =
  | { type: 'password_changed'; user: User }
  | { type: 'email_changed'; user: User }
  | { type: 'application_connected'; user: User; clientName: string }

declare module '@adonisjs/core/types' {
  interface EventsList {
    'account:alert': AccountAlert
  }
}
