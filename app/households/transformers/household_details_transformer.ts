import { BaseTransformer } from '@adonisjs/core/transformers'
import type { HouseholdDetails } from '#households/queries/household_details_query'

export default class HouseholdDetailsTransformer extends BaseTransformer<HouseholdDetails> {
  toObject() {
    return {
      ...this.pick(this.resource, ['id', 'name', 'members', 'invitations']),
      hasCreator: this.resource.creatorId !== null,
    }
  }
}
