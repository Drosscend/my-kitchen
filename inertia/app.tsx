import './css/app.css';
import { resolvePageComponent } from '@adonisjs/inertia/helpers';
import { TuyauProvider } from '@adonisjs/inertia/react';
import { createInertiaApp, type ResolvedComponent } from '@inertiajs/react';
import { type ReactElement } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { registry } from '@generated/registry';
import { client } from '~/client';
import Layout from '~/layouts/default';
import { holdInstallPrompt } from '~/lib/install_prompt';
import { OfflineClient } from '~/lib/offline_client';
import { changesOf, nameIn, refusalIn } from '~/lib/shopping_gestures';

const appName = 'Mon Garde-Manger';

const pages = import.meta.glob<ResolvedComponent>('./pages/**/*.tsx');

const offline = new OfflineClient({
	routes: registry.routes,
	page: 'shopping.index',
	loadScreen: () => pages['./pages/shopping/index.tsx'](),
	signInPage: 'session.create',
	changesOf,
	nameIn,
	refusalIn,
});

void createInertiaApp({
	http: offline,
	page: await offline.firstPage(),
	title: (title) => (title ? `${title} · ${appName}` : appName),
	resolve: (name) =>
		resolvePageComponent<ResolvedComponent>(`./pages/${name}.tsx`, pages, (page: ReactElement) => (
			<Layout>{page}</Layout>
		)),
	setup({ el, App, props }) {
		const app = (
			<TuyauProvider client={client}>
				<App {...props} />
			</TuyauProvider>
		);

		if (el.hasChildNodes()) {
			hydrateRoot(el, app);
		} else {
			createRoot(el).render(app);
		}
	},
	progress: {
		color: '#2a4290',
	},
});

holdInstallPrompt();

if ('serviceWorker' in navigator) {
	navigator.serviceWorker.register('/sw.js').catch((error) => {
		console.error('service worker registration failed:', error);
	});
}
