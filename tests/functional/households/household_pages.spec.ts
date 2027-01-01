import { test } from '@japa/runner';
import { householdPath, joinHousehold, ownHousehold } from '#tests/helpers/households';
import { assertRedirectedTo } from '#tests/helpers/http';
import { addRecipe, BREAD } from '#tests/helpers/recipes';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';

test.group('Household pages', (group) => {
	group.each.setup(() => resetState());

	test('opens a section from its short address in the own household', async ({ client }) => {
		const ada = await createUser('ada@example.com');

		const response = await client.get('/shopping').loginAs(ada);

		const adaPath = await householdPath(ada);
		assertRedirectedTo(response, `${adaPath}/shopping`);
	});

	test('carries the messages of the previous page through a short address', async ({ client }) => {
		const ada = await createUser('ada@example.com');
		const event = { name: 'email-verify' };

		const response = await client
			.get('/inventory')
			.loginAs(ada)
			.withFlashMessages({ success: 'Adresse e-mail confirmée', event });

		response.assertFlashMessage('success', 'Adresse e-mail confirmée');
		response.assertFlashMessage('event', event);
	});

	test('remembers the household a device opened last', async ({ client }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(bob, ada);
		const adaHouseholdId = await ownHousehold(ada);
		const adaHousehold = adaHouseholdId.toString();

		const adaPath = await householdPath(ada);

		const page = await client.get(`${adaPath}/inventory`).loginAs(bob).withInertia();

		const remembered = await client.get('/recipes').loginAs(bob).withCookie('household', adaHousehold);

		const bobHouseholdId = await ownHousehold(bob);

		const forgotten = await client.get('/recipes').loginAs(ada).withCookie('household', bobHouseholdId.toString());

		page.assertCookie('household', adaHousehold);
		assertRedirectedTo(remembered, `/households/${adaHousehold}/recipes`);
		assertRedirectedTo(forgotten, `/households/${adaHousehold}/recipes`);
	});

	test('shares the household on screen and those to switch to', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(bob, ada);

		const adaPath = await householdPath(ada);

		const page = await client.get(`${adaPath}/recipes`).loginAs(bob).withInertia();

		const adaHouseholdId = await ownHousehold(ada);
		const adaHousehold = adaHouseholdId.toString();
		const bobHouseholdId = await ownHousehold(bob);
		const bobHousehold = bobHouseholdId.toString();
		assert.deepEqual(page.inertiaProps.household, {
			id: adaHousehold,
			name: 'Foyer de Ada Lovelace',
			isOwn: false,
		});
		assert.deepEqual(page.inertiaProps.inventorySettings, {
			tracksExpiry: true,
			tracksPrices: true,
			currency: 'EUR',
			canManage: false,
		});
		assert.deepEqual(page.inertiaProps.households, [
			{ id: bobHousehold, name: 'Foyer de Ada Lovelace', isOwn: true },
			{ id: adaHousehold, name: 'Foyer de Ada Lovelace', isOwn: false },
		]);
	});

	test('lets every member use the kitchen of a household, and nobody else', async ({ client }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const eve = await createUser('eve@example.com');
		await joinHousehold(bob, ada);
		const recipe = await addRecipe(ada, BREAD);
		const recipePath = `${await householdPath(ada)}/recipes/${recipe.id}`;

		const member = await client.get(recipePath).loginAs(bob).withInertia();
		const stranger = await client.get(recipePath).loginAs(eve).withInertia();

		const adaPath = await householdPath(ada);

		const strangerWrite = await client
			.post(`${adaPath}/inventory`)
			.loginAs(eve)
			.form({ name: 'Lait', quantity: 1000, unit: 'mL', category: 'dairy', state: 'fresh' });

		member.assertStatus(200);
		member.assertInertiaPropsContains({ recipe: { title: 'Pain maison' } });
		stranger.assertStatus(404);
		strangerWrite.assertStatus(404);
	});

	test('sends the errors of a form back to it, in French', async ({ client }) => {
		const ada = await createUser('ada@example.com');
		const path = await householdPath(ada);

		const renamed = await client.put(path).loginAs(ada).form({ name: '   ' });
		const invited = await client.post(`${path}/invitations`).loginAs(ada).form({ email: 'bob' });

		const member = await client.post(`${path}/invitations`).loginAs(ada).form({ email: 'ada@example.com' });

		renamed.assertFlashMessage('inputErrorsBag', { name: ['Ce champ est obligatoire'] });
		invited.assertFlashMessage('inputErrorsBag', { email: ['L’adresse e-mail n’est pas valide'] });
		member.assertFlashMessage('inputErrorsBag', { email: ['Cette personne fait déjà partie du foyer'] });
	});
});
