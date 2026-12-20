import { BaseTransformer } from '@adonisjs/core/transformers'
import type { HouseholdAlerts } from '#notifications/queries/household_alerts_query'

export default class HouseholdAlertsTransformer extends BaseTransformer<HouseholdAlerts> {
  toObject() {
    return {
      id: this.resource.id.toString(),
      name: this.resource.name,
      isFollowed: this.resource.isFollowed,
      isShared: this.resource.isShared,
    }
  }
}
