import { inject } from '@adonisjs/core';
import { DEFAULT_NOTIFICATION_SETTINGS, type NotificationSettings } from '#notifications/domain/notification_settings';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { UserIdentifier } from '#identity/domain/user_identifier';

function columnsOf(settings: Partial<NotificationSettings>) {
	return {
		expiry_mail: settings.expiryMail,
		expiry_push: settings.expiryPush,
		security_push: settings.securityPush,
		cooking_push: settings.cookingPush,
		household_cooking_push: settings.householdCookingPush,
		invitation_push: settings.invitationPush,
		household_push: settings.householdPush,
		announcement_push: settings.announcementPush,
	};
}

@inject()
export class NotificationSettingsRepository {
	constructor(private readonly transactions: TransactionManager) {}

	async save(userId: UserIdentifier, changes: Partial<NotificationSettings>) {
		await this.transactions
			.currentDatabase()
			.insertInto('notification_settings')
			.values({ user_id: userId.toString(), ...columnsOf({ ...DEFAULT_NOTIFICATION_SETTINGS, ...changes }) })
			.onConflict((conflict) =>
				conflict.column('user_id').doUpdateSet({ ...columnsOf(changes), updated_at: new Date() }),
			)
			.execute();
	}
}
