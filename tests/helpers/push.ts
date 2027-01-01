import app from '@adonisjs/core/services/app';
import { OpenSession } from '#identity/actions/open_session';
import { PushSubscriptionRepository } from '#notifications/repositories/push_subscription_repository';
import { PushSender, type PushMessage, type PushTarget } from '#notifications/services/push_sender';
import type { User } from '#identity/domain/user';

export const CHROME_ON_WINDOWS =
	'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36';

/**
 * The Action would look its made up push service up.
 */
export async function addPushDevice(user: User, endpoint: string) {
	const openSession = await app.container.make(OpenSession);
	const sessionId = await openSession.execute(user, { userAgent: CHROME_ON_WINDOWS });
	const subscriptions = await app.container.make(PushSubscriptionRepository);
	await subscriptions.save({
		userId: user.getIdentifier(),
		sessionId,
		endpoint,
		p256dh: 'p256dh-key',
		auth: 'auth-secret',
	});

	return sessionId;
}

class FakePushSender extends PushSender {
	readonly sent: { endpoint: string; message: PushMessage; ttlSeconds?: number }[] = [];
	readonly gone = new Set<string>();
	readonly failing = new Set<string>();

	override get isEnabled() {
		return true;
	}

	override async send(target: PushTarget, message: PushMessage, ttlSeconds?: number) {
		this.sent.push({ endpoint: target.endpoint, message, ttlSeconds });

		if (this.failing.has(target.endpoint)) {
			throw new Error('The push service failed');
		}

		return this.gone.has(target.endpoint) ? ('gone' as const) : ('sent' as const);
	}
}

export function fakePushSender() {
	const sender = new FakePushSender();
	app.container.swap(PushSender, () => sender);

	return sender;
}

export function restorePushSender() {
	app.container.restore(PushSender);
}
