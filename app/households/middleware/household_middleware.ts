import { inject } from '@adonisjs/core'
import { HouseholdIdentifier } from '#households/domain/household_identifier'
import { MemberHouseholdsQuery } from '#households/queries/member_households_query'
import { ReceivedInvitationsQuery } from '#households/queries/received_invitations_query'
import type { MemberHousehold } from '#households/queries/member_households_query'
import type { ReceivedInvitation } from '#households/queries/received_invitations_query'
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

declare module '@adonisjs/core/http' {
  interface HttpContext {
    /**
     * The household whose kitchen the request reads and changes, set by
     * the household middleware.
     */
    householdId: HouseholdIdentifier
    /**
     * Every household of the account, for the pages to switch between.
     */
    memberHouseholds: MemberHousehold[]
    /**
     * The invitations waiting for the account, which the household menu
     * signals.
     */
    receivedInvitations: ReceivedInvitation[]
  }
}

/**
 * The cookie under which a device remembers the household it opened last.
 */
const REMEMBERED_HOUSEHOLD_COOKIE = 'household'

/**
 * Runs after the auth middleware and picks the household the request
 * works on: the one in the address, which the device then remembers, or
 * else the one it remembers, or else the account's own one. A household
 * the account is not a member of is not found.
 */
@inject()
export default class HouseholdMiddleware {
  constructor(
    private readonly memberHouseholds: MemberHouseholdsQuery,
    private readonly receivedInvitations: ReceivedInvitationsQuery
  ) {}

  async handle(ctx: HttpContext, next: NextFn) {
    const { auth, params, request, response, inertia } = ctx
    const user = auth.getUserOrFail()
    const [households, invitations] = await Promise.all([
      this.memberHouseholds.execute(user.getIdentifier()),
      this.receivedInvitations.execute(user),
    ])
    const requested: string | undefined = params.household
    const household = requested
      ? households.find(({ id }) => id === requested)
      : (households.find(({ id }) => id === request.cookie(REMEMBERED_HOUSEHOLD_COOKIE)) ??
        households.find(({ isOwn }) => isOwn))

    if (!household) {
      response.status(404)
      return inertia.render('errors/not_found', {})
    }

    if (requested) {
      response.cookie(REMEMBERED_HOUSEHOLD_COOKIE, household.id, { maxAge: '400d' })
    }

    ctx.householdId = HouseholdIdentifier.fromString(household.id)
    ctx.memberHouseholds = households
    ctx.receivedInvitations = invitations

    return next()
  }
}
