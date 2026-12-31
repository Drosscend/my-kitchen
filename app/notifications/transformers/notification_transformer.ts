import { BaseTransformer } from '@adonisjs/core/transformers';
import type { NotificationView } from '#notifications/queries/notifications_query';

export default class NotificationTransformer extends BaseTransformer<NotificationView> {
	toObject() {
		return this.pick(this.resource, [
			'id',
			'type',
			'title',
			'body',
			'url',
			'stamps',
			'announcement',
			'createdAt',
			'isUnread',
		]);
	}
}
