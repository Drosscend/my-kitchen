import { request } from 'node:https';
import { generateRequestDetails } from 'web-push';
import { webPushConfig } from '#config/web_push';

/**
 * What the service worker shows: the notification text and the page a
 * tap opens.
 */
export interface PushMessage {
	title: string;
	body: string;
	url: string;
}

export interface PushTarget {
	endpoint: string;
	p256dh: string;
	auth: string;
}

const ONE_DAY_IN_SECONDS = 86_400;

class PushRefusedError extends Error {
	constructor(readonly status: number) {
		super(`The push service answered ${status}`);
		this.name = 'PushRefusedError';
	}
}

/**
 * Delivers a message to one device through its push service, which drops
 * it once `ttlSeconds` pass without reaching the device. A device that
 * unsubscribed or uninstalled the app answers 404 or 410: it is gone for
 * good. A push service silent for `timeoutMs` fails the send.
 */
export class PushSender {
	constructor(
		private readonly config = webPushConfig,
		private readonly timeoutMs = 10_000,
	) {}

	get isEnabled() {
		return this.config !== null;
	}

	async send(target: PushTarget, message: PushMessage, ttlSeconds = ONE_DAY_IN_SECONDS): Promise<'sent' | 'gone'> {
		if (!this.config) {
			throw new Error('Web push is not configured');
		}

		const status = await this.#post(
			generateRequestDetails(
				{ endpoint: target.endpoint, keys: { p256dh: target.p256dh, auth: target.auth } },
				JSON.stringify(message),
				{ vapidDetails: this.config, TTL: ttlSeconds },
			),
		);

		if (status === 404 || status === 410) {
			return 'gone';
		}

		if (status < 200 || status > 299) {
			throw new PushRefusedError(status);
		}

		return 'sent';
	}

	/**
	 * The endpoint comes from the browser, so its answer may be of any size and any speed: only the status is read,
	 * before a deadline. web-push would keep the whole answer in memory.
	 */
	#post({ endpoint, method, headers, body }: ReturnType<typeof generateRequestDetails>) {
		return new Promise<number>((resolve, reject) => {
			const post = request(endpoint, { method, headers, signal: AbortSignal.timeout(this.timeoutMs) }, (response) => {
				resolve(response.statusCode ?? 0);
				response.destroy();
			});

			post.on('error', reject);
			post.end(body);
		});
	}
}
