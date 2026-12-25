import { test } from '@japa/runner';
import { PUBLIC_PAGE_NAMES } from '#app/shared/public_pages';
import { publicPageUrl } from '#app/shared/seo';
import { locales } from '#core/domain/locale';
import { db } from '#shared/services/db';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';

const ENGLISH_BROWSER = 'en-GB,en;q=0.9';

test.group('Language', (group) => {
	group.each.setup(() => resetState());

	test('gives each public page an address per language, tied to one another', async ({ client, assert }) => {
		const french = await client.get('/expiry-dates').header('accept-language', ENGLISH_BROWSER);
		const english = await client.get('/en/expiry-dates').header('accept-language', 'fr');

		french.assertStatus(200);
		english.assertStatus(200);
		assert.include(french.text(), '<html lang="fr">');
		assert.include(french.text(), 'suit les dates de péremption');
		assert.include(english.text(), '<html lang="en">');
		assert.include(english.text(), 'keeps track of the expiry dates');
		assert.include(english.text(), '<link rel="canonical" href="http://localhost:3333/en/expiry-dates"');
		assert.include(english.text(), 'href="/en/shopping-list"');

		for (const page of [french, english]) {
			assert.include(page.text(), 'hrefLang="fr" href="http://localhost:3333/expiry-dates"');
			assert.include(page.text(), 'hrefLang="en" href="http://localhost:3333/en/expiry-dates"');
			assert.include(page.text(), 'hrefLang="x-default" href="http://localhost:3333/en/expiry-dates"');
		}
	});

	test('shows every public page in every language', async ({ client, assert }) => {
		for (const locale of locales) {
			for (const page of PUBLIC_PAGE_NAMES) {
				const address = new URL(publicPageUrl(page, locale)).pathname;
				const response = await client.get(address);

				response.assertStatus(200);
				assert.include(response.text(), `<html lang="${locale}">`, address);
			}
		}
	});

	test('has no page for a language it does not speak, nor a second address for French', async ({ client }) => {
		for (const path of ['/tlh', '/fr', '/fr/legal']) {
			const response = await client.get(path);

			response.assertStatus(404);
		}
	});

	test('greets a visitor in the language of the last page read, else of their browser', async ({ client }) => {
		const browsing = await client.get('/login').header('accept-language', ENGLISH_BROWSER).withInertia();
		const unknown = await client.get('/login').header('accept-language', 'ja').withInertia();

		const reader = await client
			.get('/login')
			.header('accept-language', ENGLISH_BROWSER)
			.withPlainCookie('locale', 'fr')
			.withInertia();

		const page = await client.get('/en');

		browsing.assertInertiaPropsContains({ locale: 'en' });
		unknown.assertInertiaPropsContains({ locale: 'en' });
		reader.assertInertiaPropsContains({ locale: 'fr' });
		page.assertCookie('locale', 'en');
	});

	test('speaks the language of the account, whatever the browser', async ({ client }) => {
		const ada = await createUser('ada@example.com', true, { locale: 'en' });
		const household = await client.get('/inventory').header('accept-language', 'fr').loginAs(ada);

		const refused = await client
			.post('/account/email')
			.header('accept-language', 'fr')
			.loginAs(ada)
			.form({ email: 'nobody', password: 'x' });

		household.assertStatus(302);
		refused.assertFlashMessage('inputErrorsBag', { email: ['The email address is not valid'] });
	});

	test('keeps the language and the time zone of whoever signs up', async ({ client, assert }) => {
		const response = await client.post('/signup').header('accept-language', ENGLISH_BROWSER).form({
			name: 'Ada',
			email: 'ada@example.com',
			password: 'a-secure-password',
			passwordConfirmation: 'a-secure-password',
			timeZone: 'America/New_York',
		});

		response.assertFlashMessage('success', 'A confirmation email has just been sent to you');
		const stored = await db.selectFrom('users').select(['locale', 'time_zone']).executeTakeFirstOrThrow();
		assert.deepEqual(stored, { locale: 'en', time_zone: 'America/New_York' });
	});
});
