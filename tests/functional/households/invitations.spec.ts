import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import HouseholdInvitationMail from '#households/mails/household_invitation_mail';
import { db } from '#shared/services/db';
import { householdPath, invitationPathOf, joinHousehold, memberEmails, ownHousehold } from '#tests/helpers/households';
import { assertRedirectedTo } from '#tests/helpers/http';
import { queuedLink } from '#tests/helpers/mail';
import { resetState } from '#tests/helpers/state';
import { createUser, TEST_PASSWORD } from '#tests/helpers/users';

test.group('Household invitations', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('mails an invitation that waits under the bell of its address', async ({ client, assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');

		const adaPath = await householdPath(ada);

		const invited = await client.post(`${adaPath}/invitations`).loginAs(ada).form({ email: ' Bob@Example.com ' });

		assertRedirectedTo(invited, `${adaPath}/members`);
		invited.assertFlashMessage('event', { name: 'household-invite', data: { method: 'email' } });
		mailer.mails.assertQueued(HouseholdInvitationMail, (sent) => sent.message.hasTo('bob@example.com'));
		const link = await queuedLink(mailer, /(\/invitations\/\S+)/);
		assert.match(link, /^\/invitations\/[\w-]{43}$/);

		const household = await client.get(adaPath).loginAs(ada).withInertia();

		household.assertInertiaPropsContains({
			overview: { canManage: true, invitations: [{ email: 'bob@example.com' }] },
		});

		const account = await client.get('/account').loginAs(bob).withInertia();
		account.assertInertiaPropsContains({
			invitations: [{ householdName: 'Foyer de Ada Lovelace', inviterName: 'Ada Lovelace' }],
		});
		const kitchen = await client.get('/inventory').loginAs(bob).withInertia().redirects(1);
		kitchen.assertInertiaPropsContains({
			invitations: [{ householdName: 'Foyer de Ada Lovelace' }],
		});
		const invitation = await db.selectFrom('household_invitations').select('id').executeTakeFirstOrThrow();

		const joined = await client.post(`/account/invitations/${invitation.id}`).loginAs(bob);

		assertRedirectedTo(joined, `${adaPath}/inventory`);
		joined.assertFlashMessage('event', { name: 'household-join' });
		const adaMembers = await memberEmails(ada);
		assert.deepEqual(adaMembers, ['ada@example.com', 'bob@example.com']);

		const after = await client.get(adaPath).loginAs(ada).withInertia();

		after.assertInertiaPropsContains({ overview: { invitations: [] } });
	});

	test('opens a link to whoever holds it until it expires', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const eve = await createUser('eve@example.com');
		const grace = await createUser('grace@example.com');

		const adaPath = await householdPath(ada);

		const created = await client.post(`${adaPath}/invitation-links`).loginAs(ada);

		created.assertFlashMessage('event', { name: 'household-invite', data: { method: 'link' } });
		const link = invitationPathOf(created);

		const page = await client.get(link).loginAs(bob).withInertia();
		page.assertInertiaPropsContains({
			status: 'invited',
			invitation: { householdName: 'Foyer de Ada Lovelace', inviterName: 'Ada Lovelace' },
		});

		for (const user of [bob, eve]) {
			await client.post(link).loginAs(user);
		}

		const adaMembers = await memberEmails(ada);
		assert.deepEqual(adaMembers, ['ada@example.com', 'bob@example.com', 'eve@example.com']);

		const member = await client.get(link).loginAs(bob).withInertia();
		member.assertInertiaPropsContains({ status: 'member' });

		await db
			.updateTable('household_invitations')
			.set({ expires_at: new Date(0) })
			.execute();
		const expired = await client.get(link).loginAs(bob).withInertia();
		const late = await client.post(link).loginAs(grace);

		expired.assertStatus(404);
		expired.assertInertiaPropsContains({ status: 'expired', invitation: null });
		late.assertFlashMessage('error', 'Cette invitation n’est plus valable');
		const membersAfterExpiry = await memberEmails(ada);
		assert.deepEqual(membersAfterExpiry, ['ada@example.com', 'bob@example.com', 'eve@example.com']);
	});

	test('shows a new link on the page it was asked from', async ({ client }) => {
		const ada = await createUser('ada@example.com');
		const adaPath = await householdPath(ada);

		for (const page of [adaPath, `${adaPath}/members`]) {
			const created = await client.post(`${adaPath}/invitation-links`).loginAs(ada).header('referer', page);

			assertRedirectedTo(created, page);
		}
	});

	test('brings a visitor back to the invitation after signing in', async ({ client }) => {
		const ada = await createUser('ada@example.com');
		await createUser('bob@example.com');

		const adaPath = await householdPath(ada);

		const created = await client.post(`${adaPath}/invitation-links`).loginAs(ada);

		const link = invitationPathOf(created);

		const page = await client.get(link).withInertia();
		page.assertInertiaPropsContains({ status: 'guest' });
		page.assertSession('redirect.intendedUrl', link);

		const login = await client
			.post('/login')
			.withSession({ redirect: { intendedUrl: link } })
			.form({ email: 'bob@example.com', password: TEST_PASSWORD });

		assertRedirectedTo(login, link);
	});

	test('asks for a confirmed address before joining', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com', false);

		const adaPath = await householdPath(ada);

		const created = await client.post(`${adaPath}/invitation-links`).loginAs(ada);

		const link = invitationPathOf(created);

		const page = await client.get(link).loginAs(bob).withInertia();
		const joined = await client.post(link).loginAs(bob);

		page.assertInertiaPropsContains({ status: 'unverified' });
		assertRedirectedTo(joined, '/verify-email');
		const adaMembers = await memberEmails(ada);
		assert.deepEqual(adaMembers, ['ada@example.com']);
	});

	test('lets the address of an invitation decline it', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const eve = await createUser('eve@example.com');
		const adaPath = await householdPath(ada);
		await client.post(`${adaPath}/invitations`).loginAs(ada).form({ email: 'bob@example.com' });
		const invitation = await db.selectFrom('household_invitations').select('id').executeTakeFirstOrThrow();

		const stranger = await client.delete(`/account/invitations/${invitation.id}`).loginAs(eve);

		const declined = await client.delete(`/account/invitations/${invitation.id}`).loginAs(bob);

		stranger.assertFlashMessage('error', 'Cette invitation n’est plus valable');
		declined.assertFlashMessage('success', 'Invitation refusée');
		const householdInvitations = await db.selectFrom('household_invitations').selectAll().execute();
		assert.lengthOf(householdInvitations, 0);
		const adaMembers = await memberEmails(ada);
		assert.deepEqual(adaMembers, ['ada@example.com']);
	});

	test('keeps an invitation for its address, and a link off the account page', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const eve = await createUser('eve@example.com');
		const adaPath = await householdPath(ada);
		await client.post(`${adaPath}/invitations`).loginAs(ada).form({ email: 'bob@example.com' });
		await client.post(`${adaPath}/invitation-links`).loginAs(ada);
		const invitations = await db.selectFrom('household_invitations').select('id').execute();

		for (const { id } of invitations) {
			const response = await client.post(`/account/invitations/${id}`).loginAs(eve);

			response.assertFlashMessage('error', 'Cette invitation n’est plus valable');
		}

		const adaMembers = await memberEmails(ada);
		assert.deepEqual(adaMembers, ['ada@example.com']);
		const remaining = await db.selectFrom('household_invitations').select('id').execute();
		assert.lengthOf(remaining, 2);
	});

	test('lets the creator cancel an invitation', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');

		const adaPath = await householdPath(ada);

		const created = await client.post(`${adaPath}/invitation-links`).loginAs(ada);

		const link = invitationPathOf(created);
		const invitation = await db.selectFrom('household_invitations').select('id').executeTakeFirstOrThrow();

		await client.delete(`${adaPath}/invitations/${invitation.id}`).loginAs(ada);
		const joined = await client.post(link).loginAs(bob);

		joined.assertFlashMessage('error', 'Cette invitation n’est plus valable');
		const adaMembers = await memberEmails(ada);
		assert.deepEqual(adaMembers, ['ada@example.com']);
	});

	test('lets neither a member nor the creator of another household cancel an invitation', async ({
		client,
		assert,
	}) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const eve = await createUser('eve@example.com');
		await joinHousehold(bob, ada);
		const adaPath = await householdPath(ada);
		const evePath = await householdPath(eve);
		await client.post(`${adaPath}/invitations`).loginAs(ada).form({ email: 'grace@example.com' });
		const invitation = await db.selectFrom('household_invitations').select('id').executeTakeFirstOrThrow();

		const byMember = await client.delete(`${adaPath}/invitations/${invitation.id}`).loginAs(bob);
		const byOtherCreator = await client.delete(`${evePath}/invitations/${invitation.id}`).loginAs(eve);

		byMember.assertFlashMessage('error', 'Seul le créateur du foyer peut le gérer');
		byOtherCreator.assertFlashMessage('error', 'Cette invitation n’est plus valable');
		const remaining = await db.selectFrom('household_invitations').select('id').execute();
		assert.deepEqual(remaining, [{ id: invitation.id }]);
	});

	test('lets only the creator manage the household', async ({ client, assert }) => {
		const mailer = mail.fake();
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(bob, ada);
		const path = await householdPath(ada);

		const page = await client.get(path).loginAs(bob).withInertia();

		const invited = await client.post(`${path}/invitations`).loginAs(bob).form({ email: 'eve@example.com' });

		const linked = await client.post(`${path}/invitation-links`).loginAs(bob);
		const renamed = await client.put(path).loginAs(bob).form({ name: 'Chez Bob' });

		page.assertInertiaPropsContains({
			overview: {
				canManage: false,
				hasCreator: true,
				members: [
					{ email: 'ada@example.com', isCreator: true },
					{ email: 'bob@example.com', isCreator: false },
				],
			},
		});

		for (const response of [invited, linked, renamed]) {
			response.assertFlashMessage('error', 'Seul le créateur du foyer peut le gérer');
		}

		mailer.mails.assertNoneQueued();
		const householdInvitations = await db.selectFrom('household_invitations').selectAll().execute();
		assert.lengthOf(householdInvitations, 0);

		await client.put(path).loginAs(ada).form({ name: '  Chez nous ' });

		const household = await db
			.selectFrom('households')
			.select('name')
			.where('creator_id', '=', ada.id)
			.executeTakeFirstOrThrow();

		assert.equal(household.name, 'Chez nous');
	});

	test('lets nobody manage a household whose creator deleted their account', async ({ client, assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const eve = await createUser('eve@example.com');
		await joinHousehold(bob, ada);
		await joinHousehold(eve, ada);
		const adaHouseholdId = await ownHousehold(ada);
		const household = adaHouseholdId.toString();
		const path = await householdPath(ada);
		await client.delete('/account').loginAs(ada).form({ password: TEST_PASSWORD });

		const page = await client.get(path).loginAs(bob).withInertia();
		const invited = await client.post(`${path}/invitations`).loginAs(bob).form({ email: 'grace@example.com' });
		const linked = await client.post(`${path}/invitation-links`).loginAs(bob);
		const renamed = await client.put(path).loginAs(bob).form({ name: 'Chez Bob' });
		const removed = await client.delete(`${path}/members/${eve.id}`).loginAs(bob);

		const warned = await client
			.put(`${path}/expiry-warnings`)
			.loginAs(bob)
			.json({ warnings: [{ category: 'dairy', perishable: 7, shelfStable: null }] });

		page.assertInertiaPropsContains({ overview: { canManage: false, hasCreator: false } });

		for (const response of [invited, linked, renamed, removed, warned]) {
			response.assertFlashMessage('error', 'Seul le créateur du foyer peut le gérer');
		}

		const stored = await db
			.selectFrom('households')
			.select(['name', 'creator_id'])
			.where('id', '=', household)
			.executeTakeFirstOrThrow();

		const members = await db
			.selectFrom('household_members')
			.select('user_id')
			.where('household_id', '=', household)
			.execute();

		assert.deepEqual(stored, { name: 'Foyer de Ada Lovelace', creator_id: null });
		assert.sameDeepMembers(members, [{ user_id: bob.id }, { user_id: eve.id }]);
		const invitations = await db.selectFrom('household_invitations').selectAll().execute();
		assert.lengthOf(invitations, 0);
		const warnings = await db.selectFrom('expiry_warnings').selectAll().execute();
		assert.lengthOf(warnings, 0);
	});
});
