import { BaseMail } from '@adonisjs/mail'
import { appUrl } from '#config/app'
import { EXPIRY_KINDS, unitLabel } from '#inventory/domain/catalog'
import {
  expiryAlertTitle,
  expiryDigestHeadline,
  expiryDigestSummary,
  groupExpiryAlerts,
  type ExpiryAlert,
  type HouseholdExpiryAlerts,
  type ExpiryAlertStatus,
} from '#notifications/domain/expiry_alert'
import { format, inParis } from '#utils/dates'
import { capitalize } from '#utils/text'

const swatches = {
  expired: { dot: '#e2684a', stampBackground: '#fde6dd', stampColor: '#8a2a15' },
  soon: { dot: '#e9b949', stampBackground: '#fff1c4', stampColor: '#6a4700' },
  check: { dot: '#b08a45', stampBackground: '#f3e7cf', stampColor: '#6e5320' },
} satisfies Record<ExpiryAlertStatus, { dot: string; stampBackground: string; stampColor: string }>

const quantityFormat = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })

function relativeDay(daysLeft: number) {
  if (daysLeft < -1) {
    return `depuis ${-daysLeft} jours`
  }

  if (daysLeft === -1) {
    return 'depuis hier'
  }

  if (daysLeft === 0) {
    return "aujourd'hui"
  }

  return daysLeft === 1 ? 'demain' : `dans ${daysLeft} jours`
}

function describe(alert: ExpiryAlert) {
  const [, month, day] = alert.expiresOn.split('-')

  return {
    name: alert.ingredientName,
    detail: `${quantityFormat.format(alert.quantity)} ${unitLabel(alert.unit, alert.quantity)} · ${relativeDay(alert.daysLeft)}`,
    stamp: `${EXPIRY_KINDS[alert.expiryKind].label} ${day}/${month}`,
  }
}

function sectionsOf(alerts: ExpiryAlert[]) {
  return groupExpiryAlerts(alerts).map((group) => ({
    ...swatches[group.status],
    title: expiryAlertTitle(group.status),
    items: group.alerts.map(describe),
  }))
}

/**
 * The morning digest of a recipient, one part per household they follow
 * that has news, named once there are several.
 */
export default class ExpiryDigestMail extends BaseMail {
  constructor(
    private readonly recipient: string,
    private readonly unsubscribeToken: string,
    private readonly digest: HouseholdExpiryAlerts[],
    private readonly inventoryPath: string
  ) {
    super()
  }

  prepare() {
    const alerts = this.digest.flatMap((household) => household.alerts)
    const households = this.digest.map((household) => ({
      name: household.householdName,
      url: `${appUrl}/households/${household.householdId}/inventory`,
      sections: sectionsOf(household.alerts),
    }))
    const isNamed = households.length > 1
    const subject = expiryDigestHeadline(alerts)
    const preheader = expiryDigestSummary(alerts)
    const date = format(new Date(), 'EEEE d MMMM', { in: inParis })
    const inventoryUrl = `${appUrl}${this.inventoryPath}`
    const settingsUrl = `${appUrl}/account#notifications`

    this.message
      .to(this.recipient)
      .subject(subject)
      .listUnsubscribe(`${appUrl}/notifications/unsubscribe/${this.unsubscribeToken}`, {
        oneClick: true,
      })
      .htmlView('emails/expiry_digest', {
        subject,
        preheader,
        logoUrl: `${appUrl}/email-logo.png`,
        date: capitalize(date),
        households,
        isNamed,
        inventoryUrl,
        settingsUrl,
      })
      .text(
        [
          'Ce matin dans ton garde-manger :',
          ...households.flatMap((household) => [
            ...(isNamed ? ['', `${household.name.toUpperCase()} : ${household.url}`] : []),
            ...household.sections.flatMap((section) => [
              '',
              section.title,
              ...section.items.map((item) => `- ${item.name}, ${item.stamp} (${item.detail})`),
            ]),
          ]),
          '',
          `Ouvrir mon garde-manger : ${inventoryUrl}`,
          '',
          `Tu reçois ce mail car les alertes de péremption sont activées. Pour te désabonner : ${settingsUrl}`,
        ].join('\n')
      )
  }
}
