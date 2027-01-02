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

	/**
	 * The props the server sends once, which it may leave out of its next answers.
	 */
	get onceKeys() {
		return Object.keys(this.#page?.onceProps ?? {});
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

	/**
	 * The server leaves out the props the browser already has: the page gets them back, to open alone.
	 */
	async keep(page: Page) {
		const once = new Set(Object.values(page.onceProps ?? {}).map(({ prop }) => prop));
		const known = Object.entries(this.props ?? {}).filter(([name]) => once.has(name));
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
		const shell = await cache.match(SHELL);
		const html = await shell?.text();

		if (!html || !this.#isOfThisBuild(html)) {
			await this.#keepShell(cache, address);
		}

		const keptFiles = await cache.keys();
		const known = new Set(keptFiles.map(({ url }) => url));

		const missing = performance
			.getEntriesByType('resource')
			.map(({ name }) => name)
			.filter((url) => url.startsWith(window.location.origin) && BUILT_FILE.test(new URL(url).pathname))
			.filter((url) => !known.has(url));

		// One by one: a file that fails leaves the others kept.
		await Promise.allSettled([...new Set(missing)].map((url) => cache.add(url)));
	}

	#isOfThisBuild(html: string) {
		return html.includes(`"version":${JSON.stringify(this.#version)}`);
	}

	async #keepShell(cache: Cache, address: string) {
		const answer = await fetch(address, { headers: { Accept: 'text/html' } });
		const html = await answer.text();

		if (!answer.ok || !this.#isOfThisBuild(html)) {
			throw new Error('The server answers with another build than the one of this page');
		}

		const formerFiles = await cache.keys();

		await Promise.all(formerFiles.filter(({ url }) => !url.endsWith(PAGE)).map((file) => cache.delete(file)));

		await cache.put(SHELL, new Response(html.replace('<html', '<html data-offline'), { headers: answer.headers }));
	}
}
