import app from '@adonisjs/core/services/app';
import { test } from '@japa/runner';
import { DateTime } from 'luxon';
import { StartCookingSession } from '#cooking/actions/start_cooking_session';
import { UpdateCookingSession } from '#cooking/actions/update_cooking_session';
import { LeaveHousehold } from '#households/actions/leave_household';
import { AccountAlert } from '#identity/events/account_alert';
import { DeleteOldNotifications } from '#notifications/actions/delete_old_notifications';
import { FollowHouseholdAlerts } from '#notifications/actions/follow_household_alerts';
import { MarkNotificationsRead } from '#notifications/actions/mark_notifications_read';
import { NotifyMembers } from '#notifications/actions/notify_members';
import { UpdateNotificationSettings } from '#notifications/actions/update_notification_settings';
import { db } from '#shared/services/db';
import { joinHousehold, ownHousehold } from '#tests/helpers/households';
import { notificationsOf } from '#tests/helpers/notifications';
import { fakePushSender, restorePushSender } from '#tests/helpers/push';
import { addRecipe, BREAD } from '#tests/helpers/recipes';
import { valueOf } from '#tests/helpers/results';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';

function moveBack(days: number) {
	return db
		.updateTable('notifications')
		.set({ created_at: DateTime.now().minus({ days }).toJSDate() })
		.execute();
}

test.group('Notifications', (group) => {
	group.each.setup(async () => {
		await resetState();

		return () => restorePushSender();
	});

	test('keeps a security alert whose push is off, in the language its reader has', async ({ assert }) => {
		const sender = fakePushSender();
		const ada = await createUser('ada@example.com');
		const grace = await createUser('grace@example.com', true, { locale: 'en' });
		const updateNotificationSettings = await app.container.make(UpdateNotificationSettings);
		await updateNotificationSettings.execute(ada, { securityPush: false });

		await AccountAlert.dispatch(ada, { type: 'application_connected', clientName: 'Claude' });
		await AccountAlert.dispatch(grace, { type: 'email_changed' });

		const toAda = await notificationsOf(ada);
		const toGrace = await notificationsOf(grace);
		assert.lengthOf(sender.sent, 0);
		assert.containSubset(toAda, [
			{
				type: 'application_connected',
				title: 'Nouvelle application connectée : Claude',
				url: '/account/assistants',
				isUnread: true,
			},
		]);
		assert.lengthOf(toAda, 1);
		assert.deepEqual(
			toGrace.map(({ body }) => body),
			['New address: grace@example.com'],
		);
	});

	test('stays unread until its reader saw it', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const markNotificationsRead = await app.container.make(MarkNotificationsRead);
		await AccountAlert.dispatch(ada, { type: 'google_linked' });
		await moveBack(1);
		const [seen] = await notificationsOf(ada);
		await AccountAlert.dispatch(ada, { type: 'google_unlinked' });

		await markNotificationsRead.execute(ada, { until: seen.createdAt.toISOString() });
		const afterFirst = await notificationsOf(ada);
		await markNotificationsRead.execute(ada, { until: '2999-01-01T00:00:00.000Z' });
		await markNotificationsRead.execute(ada, { until: seen.createdAt.toISOString() });
		const afterAll = await notificationsOf(ada);
		await db
			.updateTable('notifications')
			.set({ created_at: DateTime.now().plus({ minutes: 1 }).toJSDate() })
			.where('type', '=', 'google_unlinked')
			.execute();
		const later = await notificationsOf(ada);

		assert.deepEqual(
			afterFirst.map(({ type, isUnread }) => [type, isUnread]),
			[
				['google_unlinked', true],
				['google_linked', false],
			],
		);
		assert.isFalse(afterAll.some(({ isUnread }) => isUnread));
		assert.isTrue(later[0].isUnread);
	});

	test('shows a recipe of the household while it is cooked', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const grace = await createUser('grace@example.com');
		await joinHousehold(bob, ada);
		await joinHousehold(grace, ada);
		const adaHouseholdId = await ownHousehold(ada);
		const householdId = adaHouseholdId.toString();
		const followHouseholdAlerts = await app.container.make(FollowHouseholdAlerts);
		await followHouseholdAlerts.execute(grace, { householdId, isFollowed: false });
		const recipe = await addRecipe(ada, BREAD);

		const startCookingSession = await app.container.make(StartCookingSession);

		const started = await startCookingSession.execute(ada, {
			householdId,
			recipeId: recipe.id,
			deviceId: 'this-device',
		});

		const code = valueOf(started);

		const toAda = await notificationsOf(ada);
		const toGrace = await notificationsOf(grace);
		const toBob = await notificationsOf(bob);
		assert.lengthOf(toAda, 0);
		assert.lengthOf(toGrace, 0);
		assert.containSubset(toBob, [{ type: 'household_cooking', title: BREAD.title, url: `/cook/${code}` }]);

		const updateCookingSession = await app.container.make(UpdateCookingSession);
		await updateCookingSession.execute({ code, closed: true });

		const afterwards = await notificationsOf(bob);
		assert.lengthOf(afterwards, 0);
	});

	test('does not open the recipe of another household once a code is given again', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		const eve = await createUser('eve@example.com');
		await joinHousehold(bob, ada);
		const adaHouseholdId = await ownHousehold(ada);
		const eveHouseholdId = await ownHousehold(eve);
		const recipe = await addRecipe(eve, BREAD);
		const startCookingSession = await app.container.make(StartCookingSession);

		const started = await startCookingSession.execute(eve, {
			householdId: eveHouseholdId.toString(),
			recipeId: recipe.id,
			deviceId: 'this-device',
		});

		const notifyMembers = await app.container.make(NotifyMembers);

		await notifyMembers.execute({
			householdId: adaHouseholdId,
			except: ada.getIdentifier(),
			content: { type: 'household_cooking', recipeTitle: 'Pain', memberName: 'Ada', code: valueOf(started) },
		});

		const toBob = await notificationsOf(bob);
		assert.lengthOf(toBob, 0);
	});

	test('takes those of a household away from whoever leaves it', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const bob = await createUser('bob@example.com');
		await joinHousehold(bob, ada);
		const adaHouseholdId = await ownHousehold(ada);
		const householdId = adaHouseholdId.toString();
		const notifyMembers = await app.container.make(NotifyMembers);
		await notifyMembers.execute({
			householdId: adaHouseholdId,
			except: ada.getIdentifier(),
			content: { type: 'household_cooking', recipeTitle: 'Pain', memberName: 'Ada', code: '123456' },
		});
		const kept = await db.selectFrom('notifications').select('user_id').execute();

		const leaveHousehold = await app.container.make(LeaveHousehold);
		await leaveHousehold.execute(bob, { householdId });

		const remaining = await db.selectFrom('notifications').select('user_id').where('user_id', '=', bob.id).execute();
		assert.deepEqual(kept, [{ user_id: bob.id }]);
		assert.lengthOf(remaining, 0);
	});

	test('forgets them after thirty days', async ({ assert }) => {
		const ada = await createUser('ada@example.com');
		const deleteOldNotifications = await app.container.make(DeleteOldNotifications);
		await AccountAlert.dispatch(ada, { type: 'password_changed' });
		await moveBack(29);
		await deleteOldNotifications.execute();
		const recent = await notificationsOf(ada);

		await moveBack(31);
		const old = await notificationsOf(ada);
		await deleteOldNotifications.execute();

		const stored = await db.selectFrom('notifications').selectAll().execute();
		assert.lengthOf(recent, 1);
		assert.lengthOf(old, 0);
		assert.lengthOf(stored, 0);
	});
});
