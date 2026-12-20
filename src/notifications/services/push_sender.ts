import { setTimeout } from 'node:timers/promises'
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

const ONE_DAY_IN_SECONDS = 86_400

/**
 * Delivers a message to one device through its push service, which drops
 * it once `ttlSeconds` pass without reaching the device. A device that
 * unsubscribed or uninstalled the app answers 404 or 410: it is gone for
 * good. A push service silent for `timeoutMs` fails the send.
 */
export class PushSender {
  constructor(
    private readonly config = webPushConfig,
    private readonly timeoutMs = 10_000
  ) {}

  get isEnabled() {
    return this.config !== null
  }

  async send(
    target: PushTarget,
    message: PushMessage,
    ttlSeconds = ONE_DAY_IN_SECONDS
  ): Promise<'sent' | 'gone'> {
    if (!this.config) {
      throw new Error('Web push is not configured')
    }

    try {
      // The socket timeout of web-push restarts on every byte, and the endpoint
      // comes from the browser: only a deadline bounds a service that trickles.
      await Promise.race([
        sendNotification(
          { endpoint: target.endpoint, keys: { p256dh: target.p256dh, auth: target.auth } },
          JSON.stringify(message),
          { vapidDetails: this.config, TTL: ttlSeconds, timeout: this.timeoutMs }
        ),
        setTimeout(this.timeoutMs, undefined, { ref: false }).then(() => {
          throw new Error(`The push service did not answer within ${this.timeoutMs} ms`)
        }),
      ])
      return 'sent'
    } catch (error) {
      if (error instanceof WebPushError && (error.statusCode === 404 || error.statusCode === 410)) {
        return 'gone'
      }

      throw error
    }
  }
}
