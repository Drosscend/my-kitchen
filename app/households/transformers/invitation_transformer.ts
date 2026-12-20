import { BaseTransformer } from '@adonisjs/core/transformers'
import type { InvitationView } from '#households/queries/invitation_query'

export default class InvitationTransformer extends BaseTransformer<InvitationView> {
  toObject() {
    return this.pick(this.resource, ['householdId', 'householdName', 'inviterName', 'expiresAt'])
  }
}
