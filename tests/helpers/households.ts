import app from '@adonisjs/core/services/app'
import { OwnHouseholdQuery } from '#households/queries/own_household_query'
import type { User } from '#identity/domain/user'

export async function ownHousehold(user: User) {
  const query = await app.container.make(OwnHouseholdQuery)
  return query.execute(user.getIdentifier())
}

/**
 * Where the pages of a user's own household live, such as
 * `${await householdPath(user)}/inventory`.
 */
export async function householdPath(user: User) {
  return `/households/${(await ownHousehold(user)).toString()}`
}
