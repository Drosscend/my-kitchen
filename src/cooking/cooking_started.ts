import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { UserIdentifier } from '#identity/domain/user_identifier'

/**
 * A recipe a member started cooking in a household, announced so their
 * other devices and the other members can follow it. `device` is the push
 * endpoint of the browser it was started from, when that browser has one:
 * it needs no telling.
 */
export interface CookingStarted {
  householdId: HouseholdIdentifier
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
