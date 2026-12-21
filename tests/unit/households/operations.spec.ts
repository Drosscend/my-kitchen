import { setTimeout } from 'node:timers/promises';
import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { errors } from '@vinejs/vine';
import { CancelInvitation } from '#households/actions/cancel_invitation';
import { CreateInvitationLink } from '#households/actions/create_invitation_link';
import { InviteByEmail } from '#households/actions/invite_by_email';
import { JoinHousehold } from '#households/actions/join_household';
import { LeaveHousehold } from '#households/actions/leave_household';
import { RemoveMember } from '#households/actions/remove_member';
import { RenameHousehold } from '#households/actions/rename_household';
import { HouseholdDetailsQuery } from '#households/queries/household_details_query';
import { DeleteAccount } from '#identity/actions/delete_account';
import { db } from '#shared/services/db';
import { TransactionManager } from '#shared/services/transaction_manager';
import { joinHousehold, memberEmails, ownHousehold } from '#tests/helpers/households';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { createUser, TEST_PASSWORD } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';

async function invitationToken(creator: User) {
	const createInvitationLink = await app.container.make(CreateInvitationLink);
	const household = await ownHousehold(creator);
	const created = await createInvitationLink.execute(creator, { householdId: household.toString() });

	return valueOf(created).split('/').at(-1);
}

async function storedHouseholds() {
	return {
		households: await db.selectFrom('households').selectAll().orderBy('id').execute(),
		members: await db.selectFrom('household_members').selectAll().orderBy('household_id').orderBy('user_id').execute(),
		invitations: await db.selectFrom('household_invitations').selectAll().orderBy('id').execute(),
	};
}

/**
 * Starts the second operation once the first one is done but has not
 * committed yet, and gives it the time to read what it would still see.
 */
async function overlap<First, Second>(first: () => Promise<First>, second: () => Promise<Second>) {
	const transactions = await app.container.make(TransactionManager);
	const isDone = Promise.withResolvers<void>();

	const committed = transactions.run(async () => {
		await first();
		isDone.resolve();
		await setTimeout(150);
	});

	await isDone.promise;
	const result = await second();
	await committed;

	return result;
}

test.group('Household operations', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => mail.restore();
	});

	test('leaves the management of a household to its creator, whoever asks', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const eve = await createUser('eve@example.com');
		await joinHousehold(bob, ada);
		await invitationToken(ada);
		const invitation = await db.selectFrom('household_invitations').select('id').executeTakeFirstOrThrow();
		const adaHousehold = await ownHousehold(ada);
		const householdId = adaHousehold.toString();
		const rename = await app.container.make(RenameHousehold);
		const invite = await app.container.make(InviteByEmail);
		const createLink = await app.container.make(CreateInvitationLink);
		const cancel = await app.container.make(CancelInvitation);
		const remove = await app.container.make(RemoveMember);
		const before = await storedHouseholds();

		for (const actor of [bob, eve]) {
			const refusals = [
				await rename.execute(actor, { householdId, name: 'Chez moi' }),
				await invite.execute(actor, { householdId, email: 'grace@example.com' }),
				await createLink.execute(actor, { householdId }),
				await cancel.execute(actor, { householdId, invitationId: invitation.id }),
				await remove.execute(actor, { householdId, memberId: bob.id }),
			];

			for (const refusal of refusals) {
				assert.deepEqual(refusal, { ok: false, error: { type: 'not_creator' } });
			}
		}

		const after = await storedHouseholds();
		assert.deepEqual(after, before);
	});

	test('answers a stranger as if the household did not exist', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const eve = await createUser('eve@example.com');
		const adaHousehold = await ownHousehold(ada);
		const leaveHousehold = await app.container.make(LeaveHousehold);
		const householdDetails = await app.container.make(HouseholdDetailsQuery);

		const left = await leaveHousehold.execute(eve, { householdId: adaHousehold.toString() });
		const unknown = await leaveHousehold.execute(eve, { householdId: 'unknown' });
		const read = await householdDetails.execute(eve, adaHousehold);

		assert.deepEqual(left, { ok: false, error: { type: 'household_not_found' } });
		assert.deepEqual(unknown, left);
		assert.isNull(read);
	});

	test('refuses a household name left blank or too long', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const household = await ownHousehold(ada);
		const rename = await app.container.make(RenameHousehold);

		for (const name of ['   ', 'a'.repeat(101)]) {
			await assert.rejects(
				() => rename.execute(ada, { householdId: household.toString(), name }),
				errors.E_VALIDATION_ERROR,
			);
		}
	});

	test('lets a removed member come back only with a new invitation', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const household = await ownHousehold(ada);
		const householdId = household.toString();
		const inviteByEmail = await app.container.make(InviteByEmail);
		const join = await app.container.make(JoinHousehold);
		const removeMember = await app.container.make(RemoveMember);
		const token = await invitationToken(ada);
		await join.execute(bob, { token });
		await inviteByEmail.execute(ada, { householdId, email: 'bob@example.com' });
		await inviteByEmail.execute(ada, { householdId, email: 'grace@example.com' });

		const toBob = await db
			.selectFrom('household_invitations')
			.select('id')
			.where('email', '=', 'bob@example.com')
			.executeTakeFirstOrThrow();

		await removeMember.execute(ada, { householdId, memberId: bob.id });
		const byLink = await join.execute(bob, { token });
		const byAddress = await join.execute(bob, { invitationId: toBob.id });

		for (const refusal of [byLink, byAddress]) {
			assert.deepEqual(refusal, { ok: false, error: { type: 'invitation_not_found' } });
		}

		const remaining = await db.selectFrom('household_invitations').select('email').execute();
		assert.deepEqual(remaining, [{ email: 'grace@example.com' }]);

		const newToken = await invitationToken(ada);
		await join.execute(bob, { token: newToken });
		const members = await memberEmails(ada);
		assert.deepEqual(members, ['ada@example.com', 'bob@example.com']);
	});

	test('keeps out a member who uses their link while they are removed', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const household = await ownHousehold(ada);
		const join = await app.container.make(JoinHousehold);
		const removeMember = await app.container.make(RemoveMember);
		const token = await invitationToken(ada);
		await join.execute(bob, { token });

		const joined = await overlap(
			() => removeMember.execute(ada, { householdId: household.toString(), memberId: bob.id }),
			() => join.execute(bob, { token }),
		);

		assert.deepEqual(joined, { ok: false, error: { type: 'invitation_not_found' } });
		const members = await memberEmails(ada);
		assert.deepEqual(members, ['ada@example.com']);
	});

	test('deletes a household its last two members leave at the same time', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const eve = await createUser('eve@example.com');
		await joinHousehold(bob, ada);
		await joinHousehold(eve, ada);
		const household = await ownHousehold(ada);
		const householdId = household.toString();
		const deleteAccount = await app.container.make(DeleteAccount);
		await deleteAccount.execute({ user: ada, password: TEST_PASSWORD });
		const leaveHousehold = await app.container.make(LeaveHousehold);

		await overlap(
			() => leaveHousehold.execute(bob, { householdId }),
			() => leaveHousehold.execute(eve, { householdId }),
		);

		const remaining = await db.selectFrom('households').select('id').where('id', '=', householdId).execute();
		assert.lengthOf(remaining, 0);
	});

	test('deletes the households whose last two members delete their account at the same time', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(bob, ada);
		await joinHousehold(ada, bob);
		const deleteAccount = await app.container.make(DeleteAccount);

		await overlap(
			() => deleteAccount.execute({ user: ada, password: TEST_PASSWORD }),
			() => deleteAccount.execute({ user: bob, password: TEST_PASSWORD }),
		);

		const after = await storedHouseholds();
		assert.deepEqual(after, { households: [], members: [], invitations: [] });
	});
});
