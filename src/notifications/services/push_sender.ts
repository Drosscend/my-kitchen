import { sendNotification, WebPushError } from 'web-push'
import { webPushConfig } from '#config/web_push'

/**
 * What the service worker shows: the notification text and the page a
 * tap opens.
 */
export interface PushMessage {
  title: string
  body: string
  url: string
}

export interface PushTarget {
  endpoint: string
  p256dh: string
  auth: string
}

/**
 * Delivers a message to one device through its push service. A device
 * that unsubscribed or uninstalled the app answers 404 or 410: it is gone
 * for good.
 */
export class PushSender {
  get isEnabled() {
    return webPushConfig !== null
  }

  async send(target: PushTarget, message: PushMessage): Promise<'sent' | 'gone'> {
    if (!webPushConfig) {
      throw new Error('Web push is not configured')
    }

    try {
      await sendNotification(
        { endpoint: target.endpoint, keys: { p256dh: target.p256dh, auth: target.auth } },
        JSON.stringify(message),
        { vapidDetails: webPushConfig, TTL: 86_400 }
      )
      return 'sent'
    } catch (error) {
      if (error instanceof WebPushError && (error.statusCode === 404 || error.statusCode === 410)) {
        return 'gone'
      }

      throw error
    }
  }
}
