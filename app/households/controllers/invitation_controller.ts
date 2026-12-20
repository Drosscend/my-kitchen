import { inject } from '@adonisjs/core'
import InvitationTransformer from '#app/households/transformers/invitation_transformer'
import { InvitationQuery, type InvitationView } from '#households/queries/invitation_query'
import type { User } from '#identity/domain/user'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * What the visitor of an invitation can do with it.
 */
function statusOf(invitation: InvitationView | null, user: User | undefined) {
  if (!invitation) {
    return 'expired'
  }

  if (!user) {
    return 'guest'
  }

  if (!user.isEmailVerified) {
    return 'unverified'
  }

  return invitation.isMember ? 'member' : 'invited'
}

/**
 * The page an invitation link opens, with or without an account: after
 * signing in, signing up or confirming their address, the visitor comes
 * back to it to join.
 */
@inject()
export default class InvitationController {
  constructor(private readonly invitationQuery: InvitationQuery) {}

  async render({ params, auth, inertia, request, response, session }: HttpContext) {
    const token: string = params.token
    const user = auth.user
    const invitation = await this.invitationQuery.execute(token, user?.getIdentifier())
    const status = statusOf(invitation, user)

    if (status === 'expired') {
      response.status(404)
    }

    if (status === 'guest' || status === 'unverified') {
      session.setIntendedUrl(request.url())
    }

    return inertia.render('invitations/show', {
      token,
      status,
      invitation: invitation ? InvitationTransformer.transform(invitation) : null,
    })
  }
}
