import app from '@adonisjs/core/services/app';
import { NotificationsQuery } from '#notifications/queries/notifications_query';
import type { User } from '#identity/domain/user';

export async function notificationsOf(user: User) {
	const notifications = await app.container.make(NotificationsQuery);

	return notifications.execute(user);
}
