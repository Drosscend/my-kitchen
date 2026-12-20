import { BaseTransformer } from '@adonisjs/core/transformers'
import type { ReceivedInvitation } from '#households/queries/received_invitations_query'

export default class ReceivedInvitationTransformer extends BaseTransformer<ReceivedInvitation> {
  toObject() {
    return this.pick(this.resource, ['id', 'householdName', 'inviterName', 'expiresAt'])
  }
}
