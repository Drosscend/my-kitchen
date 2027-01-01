import { test } from '@japa/runner';
import { AccountAlert } from '#identity/events/account_alert';
import { db } from '#shared/services/db';
import { resetState } from '#tests/helpers/state';
import { createUser } from '#tests/helpers/users';

test.group('Notification bell', (group) => {
	group.each.setup(() => resetState());

	test('is on every page of the kitchen, and read once opened', async ({ client }) => {
		const ada = await createUser('ada@example.com');
		await AccountAlert.dispatch(ada, { type: 'password_changed' });

		const page = await client.get('/account').loginAs(ada).withInertia();
		page.assertInertiaPropsContains({
			receivedNotifications: [{ type: 'password_changed', url: '/account/connection', isUnread: true }],
		});

		const { created_at: createdAt } = await db
			.selectFrom('notifications')
			.select('created_at')
			.executeTakeFirstOrThrow();

		const read = await client.put('/account/notifications/read').loginAs(ada).json({ until: createdAt.toISOString() });

		read.assertStatus(204);
		const after = await client.get('/account').loginAs(ada).withInertia();
		after.assertInertiaPropsContains({ receivedNotifications: [{ isUnread: false }] });
	});
});
