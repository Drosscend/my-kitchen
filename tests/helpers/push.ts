import app from '@adonisjs/core/services/app'
import { PushSender, type PushMessage, type PushTarget } from '#notifications/services/push_sender'

/**
 * Records the messages instead of calling push services. An endpoint
 * listed in `gone` answers like a device that unsubscribed, one listed in
 * `failing` like a push service that failed.
 */
class FakePushSender extends PushSender {
  readonly sent: { endpoint: string; message: PushMessage; ttlSeconds?: number }[] = []
  readonly gone = new Set<string>()
  readonly failing = new Set<string>()

  override get isEnabled() {
    return true
  }

  override async send(target: PushTarget, message: PushMessage, ttlSeconds?: number) {
    this.sent.push({ endpoint: target.endpoint, message, ttlSeconds })

    if (this.failing.has(target.endpoint)) {
      throw new Error('The push service failed')
    }

    return this.gone.has(target.endpoint) ? ('gone' as const) : ('sent' as const)
  }
}

export function fakePushSender() {
  const sender = new FakePushSender()
  app.container.swap(PushSender, () => sender)
  return sender
}

export function restorePushSender() {
  app.container.restore(PushSender)
}
