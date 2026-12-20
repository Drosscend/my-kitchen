import { inject } from '@adonisjs/core'
import logger from '@adonisjs/core/services/logger'
import mail from '@adonisjs/mail/services/main'
import { InventoryQuery, type IngredientView } from '#inventory/queries/inventory_query'
import { NotifyDevices } from '#notifications/actions/notify_devices'
import {
  type HouseholdExpiryAlerts,
  expiryDigestHeadline,
  expiryDigestSummary,
  isExpiryAlertStatus,
  noticeKey,
  type ExpiryAlert,
} from '#notifications/domain/expiry_alert'
import { signUnsubscribeToken } from '#notifications/domain/unsubscribe_token'
import ExpiryDigestMail from '#notifications/mails/expiry_digest_mail'
import { ExpiryDigestRecipientsQuery } from '#notifications/queries/expiry_digest_recipients_query'
import { HouseholdAlertsQuery } from '#notifications/queries/household_alerts_query'
import { ExpiryNoticeRepository } from '#notifications/repositories/expiry_notice_repository'

function expiryAlerts(item: IngredientView): ExpiryAlert[] {
  return item.batches.flatMap((batch) =>
    batch.expiresOn !== null &&
    batch.expiryKind !== null &&
    batch.daysLeft !== null &&
    isExpiryAlertStatus(batch.expiryStatus)
      ? [
          {
            batchId: batch.id,
            ingredientName: item.name,
            quantity: batch.quantity,
            unit: item.unit,
            status: batch.expiryStatus,
            expiresOn: batch.expiresOn,
            expiryKind: batch.expiryKind,
            daysLeft: batch.daysLeft,
          },
        ]
      : []
  )
}

/**
 * Where the digest leads: the pantry of its only household, else the one
 * the device remembers.
 */
function inventoryPath(pantries: HouseholdExpiryAlerts[]) {
  return pantries.length === 1 ? `/households/${pantries[0].householdId}/inventory` : '/inventory'
}

/**
 * Mails and pushes each recipient the batches of the households they follow that
 * entered their warning window or passed their date since the previous digest, then
 * remembers them. A recipient that fails is logged and counted, the next ones still
 * get theirs.
 */
@inject()
export class SendExpiryDigests {
  constructor(
    private readonly recipients: ExpiryDigestRecipientsQuery,
    private readonly households: HouseholdAlertsQuery,
    private readonly inventory: InventoryQuery,
    private readonly notices: ExpiryNoticeRepository,
    private readonly devices: NotifyDevices
  ) {}

  async execute() {
    await this.notices.deleteOrphans()
    let sent = 0
    let failed = 0
    // Members of a household share its pantry: each is read once a run.
    const pantries = new Map<string, ExpiryAlert[]>()

    for (const recipient of await this.recipients.execute()) {
      try {
        const notified = await this.notices.findForUser(recipient.userId)
        const followed = (await this.households.execute(recipient.userId)).filter(
          (household) => household.isFollowed
        )
        const digest: HouseholdExpiryAlerts[] = []

        for (const household of followed) {
          const key = household.id.toString()

          if (!pantries.has(key)) {
            pantries.set(key, (await this.inventory.execute(household.id)).flatMap(expiryAlerts))
          }

          const alerts = (pantries.get(key) ?? []).filter(
            (alert) => notified.get(alert.batchId) !== noticeKey(alert)
          )

          if (alerts.length > 0) {
            digest.push({ householdId: key, householdName: household.name, alerts })
          }
        }

        const alerts = digest.flatMap((household) => household.alerts)

        if (alerts.length === 0) {
          continue
        }

        const pushed = await this.devices.execute({
          userId: recipient.userId,
          alert: 'expiry',
          message: {
            title: expiryDigestHeadline(alerts),
            body: expiryDigestSummary(alerts),
            url: inventoryPath(digest),
          },
        })

        if (recipient.expiryMail) {
          await mail.send(
            new ExpiryDigestMail(
              recipient.email,
              signUnsubscribeToken(recipient.userId),
              digest,
              inventoryPath(digest)
            )
          )
        } else if (pushed === 0) {
          continue
        }

        await this.notices.record(recipient.userId, alerts, new Date())
        sent += 1
      } catch (error) {
        logger.error({ err: error, userId: recipient.userId.toString() }, 'expiry digest failed')
        failed += 1
      }
    }

    return { sent, failed }
  }
}
