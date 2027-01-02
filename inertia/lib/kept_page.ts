import { type SharedPageProps } from '@inertiajs/core';
import { type Page } from '~/lib/offline_rules';

const CACHE = 'offline';

/**
 * `public/sw.js` reads both.
 */
const SHELL = '/offline-shell';
const PAGE = '/offline-page';

/**
 * The sources Vite serves in development change under the same address: they are never kept.
 */
const BUILT_FILE = /^\/(?:(?:assets|avatars)\/.+|[^/]+\.(?:png|svg))$/;

// SAFETY: Whoever reads the flashed messages of a page checks each of them.
const NO_FLASH = {} as Page['flash'];

/**
 * What opens without the server: its last answer for the page, the shell of the document and the files they load.
 */
export class KeptPage {
	#page: Page | null = null;
	#address: string | null = null;
	#version: string | null = null;
	/**
	 * What the server sends once and then leaves out of its answers, such as the texts, from any page that held it.
	 */
	readonly #once = new Map<string, [prop: string, value: unknown]>();

	get page() {
		return this.#page;
	}

	get props(): SharedPageProps | undefined {
		return this.#page?.props;
	}

	/**
	 * Where the page is for the household opened last, kept already or not.
	 */
	get address() {
		return this.#address;
	}

	get version() {
		return this.#version;
	}

	get onceKeys() {
		return [...this.#once.keys()];
	}

	/**
	 * A short address, such as `/shopping`, leads to the page of the household, as on the server.
	 */
	isAt(pathname: string) {
		return this.#address?.endsWith(pathname) ?? false;
	}

	/**
	 * A page of another build may not fit the components of this one.
	 */
	async open(version: string | null) {
		const answer = await caches.match(PAGE);
		const kept: Page | undefined = await answer?.json();
		this.#version = version;

		if (kept && kept.version === version) {
			this.#page = kept;
			this.#address = kept.url;
		}
	}

	moveTo(address: string) {
		this.#page = null;
		this.#address = address;
	}

	async forget() {
		this.#page = null;
		this.#address = null;
		await caches.delete(CACHE);
	}

	remember({ onceProps, props }: Page) {
		for (const [key, { prop }] of Object.entries(onceProps ?? {})) {
			const sent = Object.entries(props).find(([name]) => name === prop);

			if (sent) {
				this.#once.set(key, sent);
			}
		}
	}

	/**
	 * The page gets back what the server left out, to open alone.
	 */
	async keep(page: Page) {
		this.remember(page);
		const known = [...this.#once].flatMap(([key, sent]) => (key in (page.onceProps ?? {}) ? [sent] : []));
		const complete = { ...page, props: { ...Object.fromEntries(known), ...page.props } };

		// Neither a message nor a refused field comes back with the page.
		this.#page = { ...complete, props: { ...complete.props, errors: {} }, flash: NO_FLASH };

		try {
			const cache = await caches.open(CACHE);
			await cache.put(PAGE, Response.json(this.#page));
		} catch {
			// A full device keeps the former page: the one just received still shows.
		}

		return complete;
	}

	async keepFiles(address: string) {
		const cache = await caches.open(CACHE);
		const former = await cache.match(SHELL);
		const formerHtml = await former?.text();
		const shell = formerHtml && this.#isOfThisBuild(formerHtml) ? null : await this.#fetchShell(address);

		if (shell) {
			const formerFiles = await cache.keys();

			await Promise.all(formerFiles.filter(({ url }) => !url.endsWith(PAGE)).map((file) => cache.delete(file)));
		}

		const keptFiles = await cache.keys();
		const known = new Set(keptFiles.map(({ url }) => url));

		const missing = performance
			.getEntriesByType('resource')
			.map(({ name }) => name)
			.filter((url) => url.startsWith(window.location.origin) && BUILT_FILE.test(new URL(url).pathname))
			.filter((url) => !known.has(url));

		await Promise.all([...new Set(missing)].map((url) => cache.add(url)));

		// Last: without its files, it would open on an empty page.
		if (shell) {
			await cache.put(SHELL, shell);
		}
	}

	#isOfThisBuild(html: string) {
		return html.includes(`"version":${JSON.stringify(this.#version)}`);
	}

	async #fetchShell(address: string) {
		const answer = await fetch(address, { headers: { Accept: 'text/html' } });
		const html = await answer.text();

		if (!answer.ok || !this.#isOfThisBuild(html)) {
			throw new Error('The server answers with another build than the one of this page');
		}

		return new Response(html.replace('<html', '<html data-offline'), { headers: answer.headers });
	}
}
