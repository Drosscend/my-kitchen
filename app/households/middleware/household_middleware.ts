import { inject } from '@adonisjs/core'
import { OwnHouseholdQuery } from '#households/queries/own_household_query'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

declare module '@adonisjs/core/http' {
  interface HttpContext {
    /**
     * The household whose kitchen the request reads and changes, set by
     * the household middleware.
     */
    householdId: HouseholdIdentifier
  }
}

/**
 * Runs after the auth middleware and picks the household the request
 * works on: the account's own one, until the address carries it.
 */
@inject()
export default class HouseholdMiddleware {
  constructor(private readonly ownHousehold: OwnHouseholdQuery) {}

  async handle(ctx: HttpContext, next: NextFn) {
    ctx.householdId = await this.ownHousehold.execute(ctx.auth.getUserOrFail().getIdentifier())
    return next()
  }
}
