import { inject } from '@adonisjs/core';
import { DEFAULT_NOTIFICATION_SETTINGS, type NotificationSettings } from '#notifications/domain/notification_settings';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

@inject()
export class NotificationSettingsQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(actor: Pick<User, 'id'>): Promise<NotificationSettings> {
		const settings = await this.transactions
			.currentDatabase()
			.selectFrom('notification_settings')
			.select([
				'expiry_mail as expiryMail',
				'expiry_push as expiryPush',
				'security_push as securityPush',
				'cooking_push as cookingPush',
				'household_cooking_push as householdCookingPush',
				'invitation_push as invitationPush',
				'household_push as householdPush',
				'announcement_push as announcementPush',
			])
			.where('user_id', '=', actor.id)
			.executeTakeFirst();

		return settings ?? DEFAULT_NOTIFICATION_SETTINGS;
	}
}
