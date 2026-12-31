import { BaseTransformer } from '@adonisjs/core/transformers';
import type { NotificationSettings } from '#notifications/domain/notification_settings';

export default class NotificationSettingsTransformer extends BaseTransformer<NotificationSettings> {
	toObject() {
		return this.pick(this.resource, [
			'expiryMail',
			'expiryPush',
			'securityPush',
			'cookingPush',
			'householdCookingPush',
			'invitationPush',
			'householdPush',
			'announcementPush',
		]);
	}
}
