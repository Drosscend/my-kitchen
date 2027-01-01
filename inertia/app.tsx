import './css/app.css';
import { resolvePageComponent } from '@adonisjs/inertia/helpers';
import { TuyauProvider } from '@adonisjs/inertia/react';
import { createInertiaApp, type ResolvedComponent } from '@inertiajs/react';
import { type ReactElement } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { client } from '~/client';
import Layout from '~/layouts/default';
import { holdInstallPrompt } from '~/lib/install_prompt';

const appName = 'Mon Garde-Manger';

void createInertiaApp({
	title: (title) => (title ? `${title} · ${appName}` : appName),
	resolve: (name) =>
		resolvePageComponent<ResolvedComponent>(
			`./pages/${name}.tsx`,
			import.meta.glob<ResolvedComponent>('./pages/**/*.tsx'),
			(page: ReactElement) => <Layout>{page}</Layout>,
		),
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
