// Installability only, no offline caching: Chrome offers to install the app
// only when a fetch handler exists. It stays a no-op on purpose, calling
// respondWith would proxy every Inertia request through the worker.
self.addEventListener('fetch', () => {});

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
	event.waitUntil(openPage(url));
});

// Reuses a window of the app, unless a recipe is being edited in one, which holds
// a lock (use_editing_lock.ts): nothing tells here which one, as the address of a
// client stays the one it was loaded with. A window this worker does not control
// refuses to navigate.
async function openPage(url) {
	const [windows, locks] = await Promise.all([
		self.clients.matchAll({ type: 'window', includeUncontrolled: true }),
		self.navigator.locks.query(),
	]);

	const isEditing = locks.held.some((lock) => lock.name === 'recipe-editing');
	const reusable = isEditing ? undefined : windows[0];
	const page = await reusable?.navigate(url).catch(() => null);

	return page ? page.focus() : self.clients.openWindow(url);
}
