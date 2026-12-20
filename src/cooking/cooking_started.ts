import type { UserIdentifier } from '#identity/domain/user_identifier'

/**
 * A recipe an account started cooking, announced so its other devices
 * can follow it. `device` is the push endpoint of the browser it was
 * started from, when that browser has one: it needs no telling.
 */
export interface CookingStarted {
  userId: UserIdentifier
  code: string
  recipeTitle: string
  device: string | null
}

declare module '@adonisjs/core/types' {
  interface EventsList {
    'cooking:started': CookingStarted
  }
}
