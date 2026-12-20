import { inject } from '@adonisjs/core'
import logger from '@adonisjs/core/services/logger'
import { NotificationSettingsQuery } from '#notifications/queries/notification_settings_query'
import { PushSubscriptionRepository } from '#notifications/repositories/push_subscription_repository'
import { PushSender, type PushMessage } from '#notifications/services/push_sender'
import type { UserIdentifier } from '#identity/domain/user_identifier'

export interface NotifyDevicesParams {
  userId: UserIdentifier
  alert: 'expiry' | 'security' | 'cooking' | 'householdCooking'
  message: PushMessage
  /**
   * The device the change comes from, which needs no telling.
   */
  exceptEndpoint?: string | null
}

/**
 * A started recipe is old news after a quarter of an hour: a device
 * offline longer never shows it.
 */
const COOKING_TTL_SECONDS = 15 * 60

/**
 * Pushes an alert to every device of the user who kept it on, all at
 * once. A device that is gone is forgotten; any other failure is logged
 * and skipped, so a push never fails the change that triggered it.
 * Returns the number of devices reached.
 */
@inject()
export class NotifyDevices {
  constructor(
    private readonly settings: NotificationSettingsQuery,
    private readonly subscriptions: PushSubscriptionRepository,
    private readonly sender: PushSender
  ) {}

  async execute(params: NotifyDevicesParams) {
    if (!this.sender.isEnabled) {
      return 0
    }

    const settings = await this.settings.execute(params.userId)

    const isOn = {
      expiry: settings.expiryPush,
      security: settings.securityPush,
      cooking: settings.cookingPush,
      householdCooking: settings.householdCookingPush,
    }[params.alert]

    if (!isOn) {
      return 0
    }

    const ttlSeconds =
      params.alert === 'cooking' || params.alert === 'householdCooking'
        ? COOKING_TTL_SECONDS
        : undefined
    const subscriptions = (await this.subscriptions.findForUser(params.userId)).filter(
      (subscription) => subscription.endpoint !== params.exceptEndpoint
    )

    const reached = await Promise.all(
      subscriptions.map(async (subscription) => {
        try {
          if ((await this.sender.send(subscription, params.message, ttlSeconds)) === 'gone') {
            await this.subscriptions.removeById(subscription.id)
            return false
          }

          return true
        } catch (error) {
          logger.error({ err: error, subscriptionId: subscription.id }, 'push failed')
          return false
        }
      })
    )

    return reached.filter(Boolean).length
  }
}
