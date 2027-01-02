import {
	getInitialPageFromDOM,
	router,
	xhrHttpClient,
	type HttpClient,
	type HttpRequestConfig,
	type HttpResponse,
	type PageProps,
} from '@inertiajs/core';
import { GestureQueue } from './gesture_queue.js';
import { KeptPage } from './kept_page.js';
import { OfflineRoutes, pathnameOf, type Gesture, type OfflineRules, type Page } from './offline_rules.js';
import { isUnreachable, pageIn, ServerLink } from './server_link.js';

function answerWith(page: Page): HttpResponse {
	return { status: 200, headers: { 'x-inertia': 'true' }, data: JSON.stringify(page) };
}

function withRefusals(page: Page, refusals: string[]): Page {
	return refusals.length > 0 ? { ...page, flash: { ...page.flash, error: refusals.join(' · ') } } : page;
}

/**
 * Stands for the server of Inertia while it cannot be reached: answers with the page it kept, changed by the gestures
 * that wait for the server.
 */
export class OfflineClient implements HttpClient {
	readonly #rules: OfflineRules;
	readonly #routes: OfflineRoutes;
	readonly #queue = new GestureQueue();
	readonly #kept = new KeptPage();
	readonly #server: ServerLink;
	#canKeep = false;

	constructor(rules: OfflineRules) {
		this.#rules = rules;
		this.#routes = new OfflineRoutes(rules);
		this.#server = new ServerLink(rules, this.#queue, this.#kept);
	}

	/**
	 * The page of the document, or the kept one when the service worker only had the shell to open. A browser that
	 * refuses to store anything, as in some private windows, always needs the server.
	 */
	async firstPage() {
		const page = getInitialPageFromDOM<Page>('app');

		if (!page) {
			return undefined;
		}

		try {
			await this.#kept.open(page.version);
		} catch {
			return page;
		}

		this.#canKeep = true;
		const isShell = document.documentElement.dataset.offline !== undefined;
		const first = await this.#received(isShell && this.#kept.page ? this.#kept.page : page);

		if (isShell) {
			this.#missServer();
		}

		router.once('navigate', () => this.#server.catchUp());
		window.addEventListener('online', () => this.#server.catchUp());
		window.addEventListener('offline', () => this.#missServer());

		document.addEventListener('visibilitychange', () => {
			if (document.visibilityState === 'visible') {
				this.#server.catchUp();
			}
		});

		return first;
	}

	async request(config: HttpRequestConfig): Promise<HttpResponse> {
		const url = this.#queue.named(config.url);
		const route = this.#routes.find(config.method, url);

		if (!this.#canKeep || !route || !config.headers?.['X-Inertia']) {
			return xhrHttpClient.request(config);
		}

		if (config.method === 'get') {
			return this.#read(config, this.#kept.isAt(pathnameOf(url)) ? this.#kept.page : null);
		}

		const { method } = config;
		const data = config.data instanceof FormData ? config.data : this.#queue.named(config.data);
		const gesture = { id: crypto.randomUUID(), route: route.name, params: route.params, method, url, data };
		const shown = this.#kept.isAt(window.location.pathname) ? this.#kept.page : null;

		if (shown && this.#rules.changesOf(shown.props, gesture)) {
			return this.#write(config, gesture, shown);
		}

		await this.#server.flush();

		const response = await xhrHttpClient.request({
			...config,
			url: this.#queue.named(url),
			data: data instanceof FormData ? data : this.#queue.named(data),
		});

		// It may have changed the list, as a product added from the pantry does.
		this.#server.refreshLater();

		return this.#answer(response);
	}

	async #read(config: HttpRequestConfig, kept: Page | null) {
		const refusals = this.#server.takeRefusals();

		try {
			const response = await (kept ? this.#server.reach(config) : xhrHttpClient.request(config));

			return await this.#answer(response, refusals);
		} catch (error) {
			if (!kept || !(error instanceof Error) || !isUnreachable(error)) {
				throw error;
			}

			this.#missServer();

			return answerWith(withRefusals(this.#shown(kept), refusals));
		}
	}

	/**
	 * A gesture is held before it leaves, so that it survives the page and keeps its place among the others. Alone and
	 * with the server at hand, it gets the answer of the server; otherwise it shows at once and waits for its turn.
	 */
	async #write(config: HttpRequestConfig, gesture: Gesture, kept: Page) {
		const changes = this.#rules.changesOf({ ...kept.props, ...this.#changes(kept) }, gesture);
		this.#queue.add(gesture);
		this.#server.tellStatus();
		const response = await this.#server.submit(config, gesture);

		if (response) {
			return this.#answer(response);
		}

		return answerWith({ ...this.#shown(kept), flash: { ...kept.flash, ...changes?.flash } });
	}

	async #answer(response: HttpResponse, refusals: string[] = []) {
		const page = pageIn(response);

		if (!page) {
			return response;
		}

		const received = await this.#received(page);

		return answerWith(withRefusals(received, refusals));
	}

	async #received(page: Page) {
		const userId = page.props.user?.id ?? null;

		if (!userId && !this.#routes.isSignIn(page.url)) {
			return page;
		}

		await this.#follow(userId);
		const address = this.#routes.keptAddressFrom(page.url);

		if (!userId || !address) {
			return page;
		}

		if (address !== this.#kept.address) {
			this.#kept.moveTo(address);
			this.#server.refreshLater();
		}

		if (pathnameOf(page.url) !== address) {
			return page;
		}

		const complete = await this.#kept.keep(page);

		return this.#shown(complete);
	}

	/**
	 * The kept page is that of one user, and goes with them. The gestures stay, for their author only to send them.
	 */
	async #follow(userId: string | null) {
		const isNew = userId !== this.#queue.userId;
		const keptFor = this.#kept.props?.user?.id;
		this.#queue.open(userId);

		// Without a user, even the page of another build goes: it is no longer read, and still on the device.
		if (!userId || (keptFor && keptFor !== userId)) {
			await this.#kept.forget();
		}

		if (isNew) {
			this.#server.tellStatus();
		}

		if (isNew && !this.#queue.isEmpty) {
			this.#server.sendLater();
		}
	}

	/**
	 * A visitor has nothing to send nor to bring up to date.
	 */
	#missServer() {
		if (this.#queue.userId) {
			this.#server.miss();
		}
	}

	#changes({ props }: Page) {
		const changes: Partial<PageProps> = {};

		for (const gesture of this.#queue.gestures) {
			Object.assign(changes, this.#rules.changesOf({ ...props, ...changes }, gesture));
		}

		return changes;
	}

	#shown(page: Page): Page {
		const { flash: _, ...changes } = this.#changes(page);

		return { ...page, props: { ...page.props, ...changes } };
	}
}
