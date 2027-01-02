import {
	HttpCancelledError,
	HttpNetworkError,
	HttpResponseError,
	router,
	xhrHttpClient,
	type HttpRequestConfig,
	type HttpResponse,
} from '@inertiajs/core';
import { type GestureQueue } from '~/lib/gesture_queue';
import { type KeptPage } from '~/lib/kept_page';
import { pathnameOf, type Gesture, type OfflineRules, type Page } from './offline_rules.js';
import { setOfflineStatus } from './offline_status.js';

const SENDING_LOCK = 'offline-send';
const PATIENCE_MS = 6000;
const OFFLINE_PATIENCE_MS = 1000;
const REFRESH_DELAY_MS = 1500;
const FIRST_RETRY_MS = 10_000;
const LONGEST_RETRY_MS = 60_000;

function statusOf(error: Error) {
	return error instanceof HttpResponseError ? error.response.status : null;
}

/**
 * A server that fails, as during a migration, counts as one that does not answer: the same request passes later.
 */
export function isUnreachable(error: Error) {
	return error instanceof HttpNetworkError || (statusOf(error) ?? 0) >= 500;
}

/**
 * The server asks a browser of another build to load the page again, after a write as after a read.
 */
function isOutdated(error: Error) {
	return statusOf(error) === 409;
}

export function pageIn({ headers, data }: HttpResponse): Page | null {
	return headers['x-inertia'] ? JSON.parse(data) : null;
}

/**
 * Talks to the real server: sends the gestures held, tries again while it does not answer, and brings the kept page up
 * to date.
 */
export class ServerLink {
	readonly #rules: OfflineRules;
	readonly #queue: GestureQueue;
	readonly #kept: KeptPage;
	#refusals: string[] = [];
	#isMissing = false;
	#retryDelay = FIRST_RETRY_MS;
	#retry: ReturnType<typeof setTimeout> | undefined;
	#refresh: ReturnType<typeof setTimeout> | undefined;

	constructor(rules: OfflineRules, queue: GestureQueue, kept: KeptPage) {
		this.#rules = rules;
		this.#queue = queue;
		this.#kept = kept;
	}

	get isMissing() {
		return this.#isMissing;
	}

	/**
	 * A network that lets nothing through never fails by itself: past some time, it counts as none. That time is short
	 * when the device says it has none, as in airplane mode, where a request may still hang.
	 */
	async reach(config: HttpRequestConfig) {
		const timeout = AbortSignal.timeout(navigator.onLine ? PATIENCE_MS : OFFLINE_PATIENCE_MS);
		const signal = config.signal ? AbortSignal.any([config.signal, timeout]) : timeout;

		try {
			return await xhrHttpClient.request({ ...config, signal });
		} catch (error) {
			if (error instanceof HttpCancelledError && timeout.aborted) {
				throw new HttpNetworkError('No answer in time', config.url);
			}

			throw error;
		}
	}

	/**
	 * The answer to the last gesture of the queue, or null when it waits for its turn or for the server.
	 */
	async submit(config: HttpRequestConfig, gesture: Gesture) {
		return navigator.locks.request(SENDING_LOCK, { ifAvailable: true }, (lock) => {
			if (lock && this.#queue.first?.id === gesture.id) {
				return this.#submitAlone(config, gesture);
			}

			void this.#send();

			return null;
		});
	}

	/**
	 * A write that needs the server may speak of what the gestures changed: it leaves after them.
	 */
	async flush() {
		if (!this.#queue.isEmpty) {
			await navigator.locks.request(SENDING_LOCK, () => this.#sendHeld());
		}
	}

	/**
	 * A visitor has nothing to send nor to bring up to date.
	 */
	miss() {
		if (!this.#queue.userId) {
			return;
		}

		this.#isMissing = true;
		this.tellStatus();
		this.sendLater();
	}

	tellStatus() {
		setOfflineStatus(this.#isMissing ? this.#queue.gestures.length : null);
	}

	catchUp() {
		this.#retryDelay = FIRST_RETRY_MS;

		if (this.#isMissing || !this.#queue.isEmpty) {
			void this.#send();
		} else {
			this.refreshLater();
		}
	}

	sendLater() {
		clearTimeout(this.#retry);
		this.#retry = setTimeout(() => void this.#send(), this.#retryDelay);
	}

	refreshLater() {
		clearTimeout(this.#refresh);

		this.#refresh = setTimeout(async () => {
			try {
				await this.#refreshPage();
				await this.#keepFiles();
			} catch (error) {
				if (error instanceof Error && isUnreachable(error)) {
					this.miss();
				}
			}
		}, REFRESH_DELAY_MS);
	}

	/**
	 * What the server refused since the last time, for the next page to say it.
	 */
	takeRefusals() {
		const refusals = this.#refusals;
		this.#refusals = [];

		return refusals;
	}

	/**
	 * Null when the gesture has to wait for the server. A request Inertia gave up may have reached it: the gesture
	 * stays held, and leaves again.
	 */
	async #submitAlone(config: HttpRequestConfig, gesture: Gesture) {
		try {
			const response = await this.reach({ ...config, url: gesture.url, data: gesture.data });
			await this.#release(gesture, pageIn(response));

			return response;
		} catch (error) {
			if (!(error instanceof Error) || error instanceof HttpCancelledError) {
				throw error;
			}

			if (isUnreachable(error)) {
				this.miss();

				return null;
			}

			this.#queue.remove(gesture);

			throw error;
		}
	}

	/**
	 * One tab sends at a time: the others wait, then find nothing left.
	 */
	async #send() {
		clearTimeout(this.#retry);

		await navigator.locks.request(SENDING_LOCK, async () => {
			if (!this.#isMissing && this.#queue.isEmpty) {
				return;
			}

			try {
				await this.#sendHeld();
				await this.#refreshPage();
				this.#isMissing = false;
				this.#retryDelay = FIRST_RETRY_MS;
				this.tellStatus();
				router.reload();
				void this.#keepFiles();
			} catch (error) {
				// Elsewhere, a recipe may be half written: the next page to open brings the new build.
				if (error instanceof Error && isOutdated(error) && this.#kept.isAt(window.location.pathname)) {
					window.location.reload();
				} else {
					this.sendLater();
					this.#retryDelay = Math.min(this.#retryDelay * 2, LONGEST_RETRY_MS);
				}
			}
		});
	}

	async #sendHeld() {
		for (let gesture = this.#queue.first; gesture; gesture = this.#queue.first) {
			const page = await this.#fetchPage(gesture);
			const refusal = this.#kept.props && this.#rules.refusalIn(page, this.#kept.props);

			if (refusal) {
				this.#refusals.push(refusal);
				this.#queue.remove(gesture);
			} else {
				await this.#release(gesture, page);
			}

			this.tellStatus();
		}
	}

	/**
	 * The gestures left may speak of what this one created: the page tells the name the server gave.
	 */
	async #release(gesture: Gesture, answer: Page | null) {
		const isKeptPage = answer !== null && this.#kept.isAt(pathnameOf(answer.url));
		const page = isKeptPage ? answer : await this.#refreshPage();
		this.#queue.remove(gesture, page ? this.#rules.nameIn(page.props, gesture) : undefined);
	}

	async #refreshPage() {
		const { address } = this.#kept;

		return address ? this.#fetchPage({ method: 'get', url: address }) : null;
	}

	/**
	 * Null when the server no longer knows what the request is about.
	 */
	async #fetchPage({ id, method, url, data }: Pick<Gesture, 'method' | 'url'> & Partial<Gesture>) {
		const headers = {
			'Accept': 'text/html, application/xhtml+xml',
			'X-Inertia': 'true',
			'X-Inertia-Version': this.#kept.version ?? '',
			// The server leaves out what the kept page already holds, such as the texts.
			'X-Inertia-Except-Once-Props': this.#kept.onceKeys.join(','),
		};

		try {
			const response = await this.reach({ method, url, data, headers });
			const page = pageIn(response);

			if (!page) {
				return null;
			}

			if (page.props.user?.id !== this.#queue.userId) {
				// Signed out from here, the page to sign in already shows.
				if (this.#queue.userId) {
					router.reload();
				}

				// The gestures wait for their author to sign in again, as they wait for the network.
				throw new HttpNetworkError('The session ended', url);
			}

			const pathname = pathnameOf(page.url);

			if (this.#kept.isAt(pathname)) {
				await this.#kept.keep(page);
			} else if (id && pathname !== window.location.pathname) {
				// A page nobody asked for, such as an address to confirm, says nothing of the gesture.
				throw new Error(`The server answered ${url} with ${page.url}`);
			}

			return page;
		} catch (error) {
			const isRefused = error instanceof HttpResponseError && !isUnreachable(error) && !isOutdated(error);

			if (!isRefused) {
				throw error;
			}

			return null;
		}
	}

	/**
	 * A device too full to keep them still sends and shows everything: only the next start needs the network.
	 */
	async #keepFiles() {
		const { address } = this.#kept;

		if (!address) {
			return;
		}

		try {
			await this.#rules.loadScreen();
			await this.#kept.keepFiles(address);
		} catch {
			// Tried again after the next answer.
		}
	}
}
