// Only the document and the files of a page go through here: kept_page.ts keeps
// what opens without the network, offline_client.ts answers the visits of Inertia.
self.addEventListener('fetch', (event) => {
	const { request } = event;

	if (request.mode === 'navigate') {
		event.respondWith(openPage(request));
	} else if (request.destination && new URL(request.url).origin === self.location.origin) {
		event.respondWith(caches.match(request).then((kept) => kept ?? fetch(request)));
	}
});

// Without the network, every address leads to the shopping list, the only page
// kept. A slow network only gives way to it where the list was asked for, or
// where the installed app starts.
async function openPage(request) {
	const kept = await caches.match('/offline-page').then((answer) => answer?.json());

	if (request.method !== 'GET' || !kept) {
		return fetch(request);
	}

	const { pathname } = new URL(request.url);
	const isList = [kept.url, '/shopping', '/inventory'].includes(pathname);
	const signal = isList ? AbortSignal.timeout(4000) : undefined;

	return fetch(request, { signal })
		.then((answer) => (answer.status >= 502 ? Promise.reject(answer) : answer))
		.catch(() => caches.match('/offline-shell').then((shell) => shell ?? Response.error()));
}

self.addEventListener('push', (event) => {
	const message = event.data.json();
	event.waitUntil(
		self.registration.showNotification(message.title, {
			body: message.body,
			icon: '/favicon-192.png',
			data: { url: message.url },
		}),
	);
});

self.addEventListener('notificationclick', (event) => {
	event.notification.close();
	const url = new URL(event.notification.data.url, self.location.origin).href;
	event.waitUntil(showPage(url));
});

// Reuses a window of the app, unless a recipe is being edited in one, which holds
// a lock (use_editing_lock.ts): nothing tells here which one, as the address of a
// client stays the one it was loaded with. A window this worker does not control
// refuses to navigate.
async function showPage(url) {
	const [windows, locks] = await Promise.all([
		self.clients.matchAll({ type: 'window', includeUncontrolled: true }),
		self.navigator.locks.query(),
	]);

	const isEditing = locks.held.some((lock) => lock.name === 'recipe-editing');
	const reusable = isEditing ? undefined : windows[0];
	const page = await reusable?.navigate(url).catch(() => null);

	return page ? page.focus() : self.clients.openWindow(url);
}
