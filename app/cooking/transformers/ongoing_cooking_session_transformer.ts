import { BaseTransformer } from '@adonisjs/core/transformers'
import type { OngoingCookingSession } from '#cooking/queries/ongoing_cooking_sessions_query'

export default class OngoingCookingSessionTransformer extends BaseTransformer<OngoingCookingSession> {
  toObject() {
    return this.pick(this.resource, [
      'code',
      'recipeTitle',
      'currentStepIndex',
      'stepCount',
      'updatedAt',
      'startedBy',
    ])
  }
}
