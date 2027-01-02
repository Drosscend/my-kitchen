import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { db } from '#shared/services/db';
import { householdPath, joinHousehold } from '#tests/helpers/households';
import { assertRedirectedTo } from '#tests/helpers/http';
import { resetState } from '#tests/helpers/state';
import { createNewcomer, createUser, storedUser } from '#tests/helpers/users';

test.group('Welcome', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('comes before the pantry until it is finished or skipped', async ({ client }) => {
		const ada = await createNewcomer('ada@example.com');
		const path = await householdPath(ada);

		const before = await client.get(`${path}/inventory`).loginAs(ada);
		const finished = await client.post('/welcome').loginAs(ada);
		const after = await client.get(`${path}/inventory`).loginAs(ada);

		assertRedirectedTo(before, '/welcome');
		finished.assertStatus(204);
		after.assertStatus(200);
	});

	test('opening it is not finishing it', async ({ assert, client }) => {
		const ada = await createNewcomer('ada@example.com');

		const page = await client.get('/welcome').loginAs(ada);
		const stored = await storedUser('ada@example.com');

		page.assertStatus(200);
		assert.isNull(stored?.welcomed_at);
	});

	test('hands the messages of the sign-in over to its page', async ({ client }) => {
		const ada = await createNewcomer('ada@example.com');
		const path = await householdPath(ada);

		const response = await client.get(`${path}/inventory`).loginAs(ada).withFlashMessages({ hasSignedIn: true });

		response.assertFlashMessage('hasSignedIn', true);
	});

	test('comes before a pantry already filled too', async ({ client }) => {
		const ada = await createUser('ada@example.com');
		const path = await householdPath(ada);
		await client.post(`${path}/inventory`).loginAs(ada).form({
			name: 'Riz',
			quantity: 500,
			unit: 'g',
			category: 'starches',
			state: 'dry',
		});
		await db.updateTable('users').set({ welcomed_at: null }).execute();

		const response = await client.get(`${path}/inventory`).loginAs(ada);

		assertRedirectedTo(response, '/welcome');
	});

	test('tells a guest who created the household they joined', async ({ assert, client }) => {
		const paul = await createUser('paul@example.com');
		const ada = await createNewcomer('ada@example.com');
		await db.updateTable('users').set({ name: 'Paul' }).where('id', '=', paul.id).execute();
		await joinHousehold(ada, paul);

		const guest = await client.get('/welcome').loginAs(ada).withInertia();
		const creator = await client.get('/welcome').loginAs(paul).withInertia();

		const members: { name: string; isCreator: boolean }[] = guest.inertiaProps.overview.members;

		guest.assertInertiaPropsContains({ overview: { canManage: false } });
		assert.include(
			members.find(({ isCreator }) => isCreator),
			{ name: 'Paul' },
		);
		creator.assertInertiaPropsContains({ overview: { canManage: true } });
	});

	test('names nobody once the creator deleted their account', async ({ client }) => {
		const paul = await createUser('paul@example.com');
		const ada = await createNewcomer('ada@example.com');
		await joinHousehold(ada, paul);
		await db.deleteFrom('users').where('id', '=', paul.id).execute();

		const response = await client.get('/welcome').loginAs(ada).withInertia();

		response.assertInertiaPropsContains({ overview: { canManage: false, hasCreator: false } });
	});

	test('shows who was invited from there, and a link once', async ({ assert, client }) => {
		const ada = await createNewcomer('ada@example.com');
		const path = await householdPath(ada);

		const sent = await client
			.post(`${path}/invitations`)
			.loginAs(ada)
			.header('referer', '/welcome')
			.form({ email: 'sam@example.com' });

		const made = await client.post(`${path}/invitation-links`).loginAs(ada).header('referer', '/welcome');
		const link = made.flashMessage('invitationLink');
		const page = await client.get('/welcome').loginAs(ada).withFlashMessages({ invitationLink: link }).withInertia();
		const reloaded = await client.get('/welcome').loginAs(ada).withInertia();
		const invitations: { email: string | null }[] = page.inertiaProps.overview.invitations;

		assertRedirectedTo(sent, '/welcome');
		assertRedirectedTo(made, '/welcome');
		assert.isString(link);
		assert.equal(page.inertiaProps.invitationLink, link);
		assert.notProperty(reloaded.inertiaProps, 'invitationLink');
		assert.deepEqual(
			invitations.map(({ email }) => email),
			['sam@example.com', null],
		);
	});

	test('shows a made-up kitchen, nothing of the one of the account', async ({ assert, client }) => {
		const ada = await createNewcomer('ada@example.com');
		const path = await householdPath(ada);
		await client.post(`${path}/shopping`).loginAs(ada).form({ name: 'Rutabaga' });

		const response = await client.get('/welcome').loginAs(ada).withInertia();
		const items = await db.selectFrom('shopping_items').select('name').execute();

		assert.notInclude(JSON.stringify(response.inertiaProps), 'Rutabaga');
		assert.deepEqual(items, [{ name: 'Rutabaga' }]);
	});

	test('a choice made there is saved at once and comes back to its step', async ({ assert, client }) => {
		const ada = await createNewcomer('ada@example.com');

		const response = await client
			.post('/account/profile')
			.loginAs(ada)
			.header('referer', '/welcome/hello')
			.form({ name: 'Camille', locale: 'de', timeZone: 'Europe/Paris' });

		const page = await client.get('/welcome/hello').loginAs(ada);
		const stored = await storedUser('ada@example.com');

		page.assertStatus(200);
		assertRedirectedTo(response, '/welcome/hello');
		assert.include(stored, { name: 'Camille', locale: 'de', welcomed_at: null });
	});
});
