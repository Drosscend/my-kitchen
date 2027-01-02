import '@japa/assert';
import {
	HttpNetworkError,
	HttpResponseError,
	router,
	xhrHttpClient,
	type HttpRequestConfig,
	type PageProps,
} from '@inertiajs/core';
import { test } from '@japa/runner';
import { type Gesture } from '~/lib/offline_rules';
import { OfflineClient } from './offline_client.js';

const LIST = '/households/home/shopping';

interface ListPage {
	component: string;
	url: string;
	version: string;
	props: { user: { id: string }; items: string[] };
	flash: object;
}

interface Exchange {
	method: string;
	url: string;
	data: unknown;
}

/**
 * The few things of a browser the client relies on.
 */
function fakeBrowser(
	onTestFinished: (restore: () => void) => void,
	userId = 'ada',
	storage = new Map<string, string>(),
	files = new Map<string, Response>(),
) {
	const page: ListPage = {
		component: 'list',
		url: LIST,
		version: '1',
		props: { user: { id: userId }, items: [] },
		flash: {},
	};

	const cache = {
		match: async (file: string) => files.get(file)?.clone(),
		put: async (file: string, answer: Response) => void files.set(file, answer),
		keys: async () => [],
		add: async (_file: string) => undefined,
	};

	const globals = {
		window: {
			location: { origin: 'http://kitchen.test', pathname: LIST, reload: () => undefined },
			addEventListener: () => undefined,
		},
		document: {
			documentElement: { dataset: {} },
			addEventListener: () => undefined,
			querySelector: () => ({ textContent: JSON.stringify(page) }),
		},
		localStorage: {
			getItem: (name: string) => storage.get(name) ?? null,
			setItem: (name: string, value: string) => void storage.set(name, value),
		},
		caches: { match: cache.match, open: async () => cache, delete: async () => files.clear() },
		fetch: async () => new Response('<html>"version":"1"</html>'),
		performance: { getEntriesByType: () => [{ name: 'http://kitchen.test/assets/app.js' }] },
	};

	for (const [name, value] of Object.entries(globals)) {
		const former = Object.getOwnPropertyDescriptor(globalThis, name);
		Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });

		onTestFinished(() => {
			if (former) {
				Object.defineProperty(globalThis, name, former);
			} else {
				Reflect.deleteProperty(globalThis, name);
			}
		});
	}

	return { page, storage, files, cache };
}

function rowsOf({ items }: PageProps) {
	// SAFETY: Every page of these tests is a `ListPage`.
	return items as string[];
}

/**
 * Adds a name to the list: the server numbers what it creates.
 */
function newClient() {
	return new OfflineClient({
		routes: {
			'session.create': { methods: ['GET'], pattern: '/login' },
			'shopping.index': { methods: ['GET'], pattern: '/households/:household/shopping' },
			'shopping.store': { methods: ['POST'], pattern: '/households/:household/shopping' },
			'shopping.purchases.store': { methods: ['POST'], pattern: '/households/:household/shopping/purchases' },
			'shopping.update': { methods: ['PATCH'], pattern: '/households/:household/shopping/:id' },
			'shopping.destroy': { methods: ['DELETE'], pattern: '/households/:household/shopping/:id' },
		},
		page: 'shopping.index',
		signInPage: 'session.create',
		loadScreen: async () => ({}),
		changesOf: (props, { id, route, params }) => {
			switch (route) {
				case 'shopping.store':
					return { items: [...rowsOf(props), id] };
				case 'shopping.destroy':
					return { items: rowsOf(props).filter((row) => row !== params.id) };
				case 'shopping.update':
					return {};
				default:
					return null;
			}
		},
		nameIn: (props, { route }) => (route === 'shopping.store' ? rowsOf(props).at(-1) : undefined),
		refusalIn: (page) => (page ? page.flash.error : 'Refused'),
	});
}

function write(
	method: HttpRequestConfig['method'],
	url = LIST,
	data: HttpRequestConfig['data'] = {},
): HttpRequestConfig {
	return { method, url, data, headers: { 'X-Inertia': true } };
}

test.group('Offline client', (group) => {
	let exchanges: Exchange[] = [];
	let reconnect = async (_isSending = true) => {};

	group.each.setup(() => {
		exchanges = [];

		router.once = (_, listener) => {
			reconnect = async (isSending = true) => {
				const isDone = Promise.withResolvers<void>();
				router.reload = () => isDone.resolve();
				// SAFETY: The client reads nothing from this event.
				listener({} as never);

				if (isSending) {
					await isDone.promise;
				}
			};

			return () => undefined;
		};

		return () => {
			// What the prototype of each one holds takes over again.
			Reflect.deleteProperty(xhrHttpClient, 'request');
			Reflect.deleteProperty(router, 'reload');
			Reflect.deleteProperty(router, 'once');
		};
	});

	function serve(answer: (exchange: Exchange) => object | null | Promise<object | null>) {
		xhrHttpClient.request = async ({ method, url, data }) => {
			const exchange = { method, url, data };
			exchanges.push(exchange);
			const page = await answer(exchange);

			if (!page) {
				throw new HttpNetworkError('No network', url);
			}

			return { status: 200, headers: { 'x-inertia': 'true' }, data: JSON.stringify(page) };
		};
	}

	function held(storage: Map<string, string>): Gesture[] {
		return JSON.parse(storage.get('held-gestures.ada') ?? '[]');
	}

	test('answers a write in place of the server, then sends it', async ({ assert, cleanup }) => {
		const { page, storage } = fakeBrowser(cleanup);
		const client = newClient();
		await client.firstPage();
		serve(() => null);

		const answer = await client.request(write('post'));
		const [gesture] = held(storage);

		assert.deepEqual(JSON.parse(answer.data).props.items, [gesture.id]);

		serve(() => page);
		await reconnect();

		assert.lengthOf(
			exchanges.filter(({ method }) => method === 'post'),
			2,
		);

		assert.deepEqual(held(storage), []);
	});

	test('gives to later gestures the name the server chose for what an earlier one created', async ({
		assert,
		cleanup,
	}) => {
		const { page, storage } = fakeBrowser(cleanup);
		const client = newClient();
		await client.firstPage();
		serve(() => null);
		await client.request(write('post'));
		const [{ id }] = held(storage);
		const removed = await client.request(write('delete', `${LIST}/${id}`));

		assert.deepEqual(JSON.parse(removed.data).props.items, []);

		serve(() => ({ ...page, props: { ...page.props, items: ['42'] } }));
		await reconnect();

		assert.deepEqual(
			exchanges.filter(({ method }) => method === 'delete').map(({ url }) => url),
			[`${LIST}/42`],
		);
	});

	test('sends what waits before a write that needs the server, which speaks of it', async ({ assert, cleanup }) => {
		const { page, storage } = fakeBrowser(cleanup);
		const client = newClient();
		await client.firstPage();
		serve(() => null);
		await client.request(write('post'));
		const [{ id }] = held(storage);
		serve(() => ({ ...page, props: { ...page.props, items: ['42'] } }));
		exchanges = [];
		await client.request(write('post', `${LIST}/purchases`, { purchases: [id] }));

		assert.deepEqual(
			exchanges.filter(({ method }) => method === 'post').map(({ url, data }) => [url, data]),
			[
				[LIST, {}],
				[`${LIST}/purchases`, { purchases: ['42'] }],
			],
		);
	});

	test('holds its gestures when a new build came out meanwhile', async ({ assert, cleanup }) => {
		const { storage } = fakeBrowser(cleanup);
		const client = newClient();
		await client.firstPage();
		serve(() => null);
		await client.request(write('post'));
		const [{ id }] = held(storage);
		await client.request(write('delete', `${LIST}/${id}`));

		xhrHttpClient.request = async ({ url }) => {
			throw new HttpResponseError('Another build', { status: 409, headers: {}, data: '' }, url);
		};

		const isReloaded = Promise.withResolvers<void>();
		window.location.reload = () => isReloaded.resolve();
		void reconnect();
		await isReloaded.promise;

		assert.deepEqual(
			held(storage).map(({ route }) => route),
			['shopping.store', 'shopping.destroy'],
		);
	});

	test('shares the gestures between the tabs', async ({ assert, cleanup }) => {
		const { storage } = fakeBrowser(cleanup);
		const tab = newClient();
		const otherTab = newClient();
		await tab.firstPage();
		await otherTab.firstPage();
		serve(() => null);
		await tab.request(write('post'));
		await otherTab.request(write('post'));

		assert.lengthOf(held(storage), 2);
	});

	test('brings the kept page up to date when the application opens', async ({ assert, cleanup }) => {
		const { page } = fakeBrowser(cleanup);
		const isRead = Promise.withResolvers<string>();
		await newClient().firstPage();
		const reopened = newClient();
		await reopened.firstPage();

		serve(({ url }) => {
			isRead.resolve(url);

			return page;
		});

		await reconnect(false);

		const url = await isRead.promise;

		assert.equal(url, LIST);
	}).timeout(4000);

	test('keeps a page that opens alone, with what the server had already sent', async ({ assert, cleanup }) => {
		const { page, files } = fakeBrowser(cleanup);
		const onceProps = { texts: { prop: 'texts', expiresAt: null } };
		const list = { ...page, onceProps };
		Object.assign(page, { url: '/households/home/inventory', onceProps, props: { ...page.props, texts: 'Courses' } });
		const client = newClient();
		await client.firstPage();
		serve(() => list);
		await client.request(write('get'));
		const kept = await files.get('/offline-page')?.json();

		assert.equal(kept.props.texts, 'Courses');
	});

	test('holds the gestures of an ended session', async ({ assert, cleanup }) => {
		const { page, storage } = fakeBrowser(cleanup);
		const client = newClient();
		await client.firstPage();
		serve(() => null);
		await client.request(write('patch', `${LIST}/milk`));
		serve(() => ({ ...page, component: 'login', url: '/login', props: { items: [] } }));
		await reconnect();

		assert.lengthOf(held(storage), 1);
	});

	test('keeps the page and the gestures of a user from the next one to sign in', async ({ assert, cleanup }) => {
		const { storage, files } = fakeBrowser(cleanup);
		const client = newClient();
		await client.firstPage();
		serve(() => null);
		await client.request(write('post'));

		const { page } = fakeBrowser(cleanup, 'bob', storage, files);
		page.url = '/account';
		const next = newClient();
		await next.firstPage();

		await assert.rejects(() => next.request(write('get')));
		assert.lengthOf(held(storage), 1);
	});

	test('replaces a change of the same field, except around a gesture of another kind', async ({ assert, cleanup }) => {
		const { storage } = fakeBrowser(cleanup);
		const client = newClient();
		await client.firstPage();
		serve(() => null);
		await client.request(write('patch', `${LIST}/milk`, { taken: true }));
		await client.request(write('patch', `${LIST}/milk`, { wanted: 2 }));
		await client.request(write('patch', `${LIST}/bread`, { taken: true }));
		await client.request(write('patch', `${LIST}/milk`, { taken: false }));
		await client.request(write('post'));
		await client.request(write('patch', `${LIST}/milk`, { taken: true }));

		assert.deepEqual(
			held(storage).map(({ data }) => data),
			[{ wanted: 2 }, { taken: true }, { taken: false }, {}, { taken: true }],
		);
	});

	test('sends what waits as soon as a page opens', async ({ assert, cleanup }) => {
		const { page, storage } = fakeBrowser(cleanup);
		const client = newClient();
		await client.firstPage();
		serve(() => null);
		await client.request(write('patch', `${LIST}/milk`));
		const isSent = Promise.withResolvers<void>();
		router.reload = () => isSent.resolve();
		serve(() => page);
		await client.request(write('get'));
		await isSent.promise;

		assert.deepEqual(held(storage), []);
	});

	test('sends two writes made at once in the order they were made', async ({ assert, cleanup }) => {
		const { page } = fakeBrowser(cleanup);
		const client = newClient();
		await client.firstPage();
		const isSecondMade = Promise.withResolvers<void>();
		let isFirst = true;

		serve(({ method }) => {
			const isLost = method === 'patch' && isFirst;
			isFirst &&= method !== 'patch';

			return isLost ? isSecondMade.promise.then(() => null) : page;
		});

		const ticked = client.request(write('patch', `${LIST}/milk`));
		const removed = client.request(write('delete', `${LIST}/milk`));
		isSecondMade.resolve();
		await Promise.all([ticked, removed]);
		await new Promise((resolve) => setTimeout(resolve, 50));

		assert.deepEqual(
			exchanges.filter(({ method }) => method !== 'get').map(({ method }) => method),
			['patch', 'patch', 'delete'],
		);
	});

	test('keeps a gesture the server failed on, to send it again', async ({ assert, cleanup }) => {
		const { page, storage } = fakeBrowser(cleanup);
		const client = newClient();
		await client.firstPage();
		let isDown = true;

		xhrHttpClient.request = async ({ url }) => {
			if (isDown) {
				throw new HttpResponseError('The database is away', { status: 500, headers: {}, data: '' }, url);
			}

			return { status: 200, headers: { 'x-inertia': 'true' }, data: JSON.stringify(page) };
		};

		await client.request(write('patch', `${LIST}/milk`));

		for (let attempt = 0; attempt < 5; attempt += 1) {
			await reconnect(false);
			await new Promise((resolve) => setTimeout(resolve, 20));
		}

		const heldWhileDown = held(storage).length;
		isDown = false;
		await reconnect();

		assert.equal(heldWhileDown, 1);
		assert.deepEqual(held(storage), []);
	});

	test('names what was created for a gesture made while the others leave', async ({ assert, cleanup }) => {
		const { page, storage } = fakeBrowser(cleanup);
		const client = newClient();
		await client.firstPage();
		serve(() => null);
		await client.request(write('post'));
		await client.request(write('post'));
		const [{ id }] = held(storage);
		const rows: string[] = [];
		let late: Promise<unknown> | undefined;

		serve(({ method, url }) => {
			if (method === 'post') {
				rows.push(String(rows.length + 1));
			}

			if (method === 'post' && rows.length === 2) {
				late = client.request(write('delete', `${LIST}/${id}`));
			}

			if (method === 'delete') {
				rows.splice(rows.indexOf(url.split('/').at(-1) ?? ''), 1);
			}

			return { ...page, props: { ...page.props, items: [...rows] } };
		});

		await reconnect();
		await late;

		assert.deepEqual(rows, ['2']);
	});

	test('names what was created for a gesture made before the server answered', async ({ assert, cleanup }) => {
		const { page } = fakeBrowser(cleanup);
		const client = newClient();
		await client.firstPage();
		const isAnswered = Promise.withResolvers<void>();
		const rows: string[] = [];

		serve(({ method, url }) => {
			if (method === 'post') {
				rows.push(String(rows.length + 1));
			}

			if (method === 'delete') {
				rows.splice(rows.indexOf(url.split('/').at(-1) ?? ''), 1);
			}

			const answer = { ...page, props: { ...page.props, items: [...rows] } };

			return method === 'post' && rows.length === 1 ? isAnswered.promise.then(() => answer) : answer;
		});

		const first = client.request(write('post'));
		const second = await client.request(write('post'));
		const [shown] = JSON.parse(second.data).props.items;
		await client.request(write('delete', `${LIST}/${shown}`));
		isAnswered.resolve();
		await first;
		await reconnect();

		assert.deepEqual(rows, ['2']);
	});

	test('finishes sending on a device too full to keep the files, and keeps no shell without them', async ({
		assert,
		cleanup,
	}) => {
		const { page, storage, files, cache } = fakeBrowser(cleanup);
		const client = newClient();
		await client.firstPage();
		serve(() => null);
		await client.request(write('post'));
		serve(() => page);
		const isTried = Promise.withResolvers<void>();

		cache.add = async () => {
			isTried.resolve();

			throw new DOMException('The device is full', 'QuotaExceededError');
		};

		await reconnect();
		await isTried.promise;
		await new Promise((resolve) => setTimeout(resolve, 20));

		assert.deepEqual(held(storage), []);
		assert.isFalse(files.has('/offline-shell'));
	});
});
