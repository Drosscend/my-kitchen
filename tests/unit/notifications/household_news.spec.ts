import { setTimeout } from 'node:timers/promises';
import app from '@adonisjs/core/services/app';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { InviteByEmail } from '#households/actions/invite_by_email';
import { JoinHousehold } from '#households/actions/join_household';
import { LeaveHousehold } from '#households/actions/leave_household';
import { RemoveMember } from '#households/actions/remove_member';
import { FollowHouseholdAlerts } from '#notifications/actions/follow_household_alerts';
import { UpdateNotificationSettings } from '#notifications/actions/update_notification_settings';
import { db } from '#shared/services/db';
import { joinHousehold, ownHousehold } from '#tests/helpers/households';
import { notificationsOf } from '#tests/helpers/notifications';
import { addPushDevice, fakePushSender, restorePushSender } from '#tests/helpers/push';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';
import type { User } from '#identity/domain/user';

async function typesOf(user: User) {
	const notifications = await notificationsOf(user);

	return notifications.map(({ type }) => type);
}

async function invite(actor: User, email: string) {
	const householdId = await ownHousehold(actor);
	const inviteByEmail = await app.container.make(InviteByEmail);
	await inviteByEmail.execute(actor, { householdId: householdId.toString(), email });
}

test.group('Household news', (group) => {
	group.each.setup(async () => {
		await resetState();
		mail.fake();

		return () => {
			mail.restore();
			restorePushSender();
		};
	});

	test('tells the other members once that somebody joined', async ({ assert }) => {
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const grace = await createUser('grace@example.com');
		await joinHousehold(grace, ada);
		await addPushDevice(ada, 'https://push.example/ada');
		await addPushDevice(bob, 'https://push.example/bob');
		const adaHouseholdId = await ownHousehold(ada);
		const householdId = adaHouseholdId.toString();
		const followHouseholdAlerts = await app.container.make(FollowHouseholdAlerts);
		await followHouseholdAlerts.execute(grace, { householdId, isFollowed: false });
		const joinHouseholdAction = await app.container.make(JoinHousehold);
		const updateNotificationSettings = await app.container.make(UpdateNotificationSettings);
		await updateNotificationSettings.execute(bob, { invitationPush: false });
		await invite(ada, 'bob@example.com');
		const invitation = await db.selectFrom('household_invitations').select('id').executeTakeFirstOrThrow();

		await joinHouseholdAction.execute(bob, { invitationId: invitation.id });
		await invite(ada, 'bob@example.com');
		const again = await db.selectFrom('household_invitations').select('id').executeTakeFirstOrThrow();
		await joinHouseholdAction.execute(bob, { invitationId: again.id });

		const toAda = await notificationsOf(ada);
		const toBob = await typesOf(bob);
		const toGrace = await typesOf(grace);
		assert.lengthOf(toAda, 1);
		assert.containSubset(toAda, [
			{
				type: 'member_joined',
				title: 'Ada Lovelace a rejoint Foyer de Ada Lovelace',
				url: `/households/${householdId}`,
			},
		]);
		assert.deepEqual(toBob, []);
		assert.deepEqual(toGrace, []);
		assert.deepEqual(
			sender.sent.map(({ endpoint }) => endpoint),
			['https://push.example/ada'],
		);
	});

	test('tells who stays that a member left, and who was removed that they were', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const grace = await createUser('grace@example.com');
		const linus = await createUser('linus@example.com');
		await joinHousehold(bob, ada);
		await joinHousehold(grace, ada);
		await joinHousehold(linus, ada);
		const adaHouseholdId = await ownHousehold(ada);
		const householdId = adaHouseholdId.toString();
		const leaveHousehold = await app.container.make(LeaveHousehold);
		const removeMember = await app.container.make(RemoveMember);

		await leaveHousehold.execute(bob, { householdId });

		const afterLeaving = {
			ada: await typesOf(ada),
			bob: await typesOf(bob),
			grace: await typesOf(grace),
			linus: await typesOf(linus),
		};

		await removeMember.execute(ada, { householdId, memberId: grace.id });

		const afterRemoval = {
			ada: await typesOf(ada),
			bob: await typesOf(bob),
			grace: await typesOf(grace),
			linus: await typesOf(linus),
		};

		assert.deepEqual(afterLeaving, {
			ada: ['member_left'],
			bob: [],
			grace: ['member_left'],
			linus: ['member_left'],
		});
		assert.deepEqual(afterRemoval, {
			ada: ['member_left'],
			bob: [],
			grace: ['membership_ended'],
			linus: ['member_left', 'member_left'],
		});
	});

	test('pushes an invitation to the devices of its address, unless it is a member', async ({ assert }) => {
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const grace = await createUser('grace@example.com', false);
		const linus = await createUser('linus@example.com');
		await joinHousehold(linus, ada);
		await addPushDevice(linus, 'https://push.example/linus');
		await addPushDevice(grace, 'https://push.example/grace');
		await addPushDevice(bob, 'https://push.example/bob');

		for (const email of ['linus@example.com', 'grace@example.com', 'nobody@example.com', 'bob@example.com']) {
			await invite(ada, email);
		}

		// The push leaves after the answer.
		for (let attempt = 0; attempt < 50 && sender.sent.length === 0; attempt += 1) {
			await setTimeout(20);
		}

		await setTimeout(50);
		assert.deepEqual(
			sender.sent.map(({ endpoint, message }) => [endpoint, message.title]),
			[['https://push.example/bob', 'Ada Lovelace t’invite dans Foyer de Ada Lovelace']],
		);
		assert.match(sender.sent[0].message.url, /^\/invitations\/[\w-]{43}$/);
		const notifications = await typesOf(bob);
		assert.deepEqual(notifications, []);
	});
});
