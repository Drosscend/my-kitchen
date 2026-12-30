import { test } from '@japa/runner';
import { assertRedirectedTo } from '#tests/helpers/http';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';

/**
 * What a page shows for a text missing from the files it asks for.
 */
const RAW_IDENTIFIER = /[>"][a-z_]+(\.[a-z_]+)+[<"](?!:)/;

test.group('Home page', (group) => {
	group.each.setup(() => resetState());

	test('renders the landing page on the server with its search tags', async ({ client, assert }) => {
		const response = await client.get('/');

		response.assertStatus(200);
		const html = response.text();
		assert.include(
			html,
			'<title data-inertia>Application d’inventaire garde-manger et recettes, avec Claude · Mon Garde-Manger</title>',
		);
		assert.include(html, '<link rel="canonical" href="http://localhost:3333/"');
		assert.include(html, '<meta property="og:image" content="http://localhost:3333/og/fr.png"');
		assert.include(html, '"@type":"WebSite"');
		assert.include(html, '"@type":"FAQPage"');
		assert.include(html, 'Ton garde-manger et tes recettes, dans une seule application.');
		assert.notMatch(html, RAW_IDENTIFIER);
		assert.notInclude(html, 'noindex');
	});

	test('renders each feature page on the server with its search tags', async ({ client, assert }) => {
		const pages = [
			['/recipe-app', 'Une application pour ranger tes recettes et les cuisiner.'],
			['/expiry-dates', 'application qui suit les dates de péremption de ton frigo et de tes placards.'],
			['/shopping-list', 'Une liste de courses reliée à ton garde-manger.'],
			['/price-tracker', 'Suis le prix de tes courses, ticket après ticket.'],
			['/household-sharing', 'Ta liste de courses et ton garde-manger, partagés en famille.'],
			['/ai-assistant', 'Ton garde-manger dans Claude et ChatGPT.'],
		];

		for (const [path, heading] of pages) {
			const response = await client.get(path);

			response.assertStatus(200);
			const html = response.text();
			assert.include(html, `<link rel="canonical" href="http://localhost:3333${path}"`);
			assert.include(html, heading);
			assert.notInclude(html, 'noindex');
			assert.notMatch(html, RAW_IDENTIFIER);
		}
	});

	test('keeps the pages with nothing to rank out of search engines', async ({ client, assert }) => {
		const response = await client.get('/login');

		response.assertStatus(200);
		assert.include(response.text(), '<meta name="robots" content="noindex" />');
	});

	test('points crawlers to the sitemap of the indexed pages', async ({ client, assert }) => {
		const robots = await client.get('/robots.txt');

		robots.assertStatus(200);
		robots.assertHeader('content-type', 'text/plain; charset=utf-8');
		assert.include(robots.text(), 'Disallow: /mcp\n');
		assert.include(robots.text(), 'Sitemap: http://localhost:3333/sitemap.xml');

		const sitemap = await client.get('/sitemap.xml');

		sitemap.assertStatus(200);
		sitemap.assertHeader('content-type', 'application/xml; charset=utf-8');
		assert.include(sitemap.text(), '<loc>http://localhost:3333/</loc>');
		assert.include(sitemap.text(), '<loc>http://localhost:3333/legal</loc>');
		assert.include(sitemap.text(), '<loc>http://localhost:3333/recipe-app</loc>');
		assert.include(sitemap.text(), '<loc>http://localhost:3333/expiry-dates</loc>');
		assert.include(sitemap.text(), '<loc>http://localhost:3333/shopping-list</loc>');
		assert.include(sitemap.text(), '<loc>http://localhost:3333/price-tracker</loc>');
		assert.include(sitemap.text(), '<loc>http://localhost:3333/household-sharing</loc>');
		assert.include(sitemap.text(), '<loc>http://localhost:3333/ai-assistant</loc>');
	});

	test('sends a signed-in user to the pantry', async ({ client }) => {
		const user = await createUser('ada@example.com');

		const response = await client.get('/').loginAs(user);

		assertRedirectedTo(response, '/inventory');
	});

	test('serves the cooking demo it frames, from the same origin only', async ({ client }) => {
		const response = await client.get('/cook/demo').withInertia();

		response.assertStatus(200);
		response.assertInertiaComponent('cook/demo');
		response.assertInertiaPropsContains({ recipe: { title: 'Ratatouille au four' } });
		response.assertHeader('x-frame-options', 'SAMEORIGIN');
	});
});
