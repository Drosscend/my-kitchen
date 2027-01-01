import { test } from '@japa/runner';
import { db } from '#shared/services/db';
import { householdPath, joinHousehold, memberEmails } from '#tests/helpers/households';
import { assertRedirectedTo } from '#tests/helpers/http';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';

test.group('Household membership', (group) => {
	group.each.setup(() => resetState());

	test('lets a member leave, leaving behind what they added', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(bob, ada);
		const path = await householdPath(ada);
		await client.post(`${path}/shopping`).loginAs(bob).form({ name: 'Lait' });

		const page = await client.get(path).loginAs(bob).withInertia();
		const left = await client.delete(`${path}/membership`).loginAs(bob);
		const after = await client.get(path).loginAs(bob);

		page.assertInertiaPropsContains({ overview: { canManage: false } });
		assertRedirectedTo(left, '/account');
		left.assertFlashMessage('success', 'Tu as quitté le foyer');
		after.assertStatus(404);
		const adaMembers = await memberEmails(ada);
		assert.deepEqual(adaMembers, ['ada@example.com']);
		const shoppingItems = await db.selectFrom('shopping_items').selectAll().execute();
		assert.lengthOf(shoppingItems, 1);
	});

	test('keeps the creator in their household', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(bob, ada);
		const path = await householdPath(ada);

		const left = await client.delete(`${path}/membership`).loginAs(ada);
		const removed = await client.delete(`${path}/members/${ada.id}`).loginAs(ada);

		for (const response of [left, removed]) {
			response.assertFlashMessage('error', 'Le créateur reste toujours dans son foyer');
		}

		const adaMembers = await memberEmails(ada);
		assert.deepEqual(adaMembers, ['ada@example.com', 'bob@example.com']);
	});

	test('lets only the creator remove a member', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const eve = await createUser('eve@example.com');
		await joinHousehold(bob, ada);
		await joinHousehold(eve, ada);
		const path = await householdPath(ada);

		const byMember = await client.delete(`${path}/members/${eve.id}`).loginAs(bob);
		const byCreator = await client.delete(`${path}/members/${eve.id}`).loginAs(ada);
		const again = await client.delete(`${path}/members/${eve.id}`).loginAs(ada);

		byMember.assertFlashMessage('error', 'Seul le créateur du foyer peut le gérer');
		assertRedirectedTo(byCreator, `${path}/members`);
		byCreator.assertFlashMessage('success', 'Membre retiré du foyer');
		again.assertFlashMessage('error', 'Ce membre ne fait pas partie du foyer');
		const adaMembers = await memberEmails(ada);
		assert.deepEqual(adaMembers, ['ada@example.com', 'bob@example.com']);
		const removed = await client.get(`${path}/inventory`).loginAs(eve);
		removed.assertStatus(404);
	});

	test('shows the members nothing more of each other than who they are', async ({ assert, client }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(bob, ada);
		const path = await householdPath(ada);

		const page = await client.get(path).loginAs(bob).withInertia();

		// SAFETY: `households/show` is rendered with the overview of the household.
		const { members } = page.inertiaProps.overview as { members: object[] };
		assert.sameMembers(Object.keys(members[0]), ['id', 'name', 'email', 'avatar', 'isCreator']);
	});
});
