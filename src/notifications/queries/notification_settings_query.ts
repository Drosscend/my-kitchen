import { inject } from '@adonisjs/core';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';

/**
 * Push settings only apply once the user added a device.
 */
export interface NotificationSettings {
	expiryMail: boolean;
	expiryPush: boolean;
	securityPush: boolean;
	cookingPush: boolean;
	/**
	 * The recipes the other members of a household start, off by default.
	 */
	householdCookingPush: boolean;
}

@inject()
export class NotificationSettingsQuery {
	constructor(private readonly transactions: TransactionManager) {}

	async execute(actor: Pick<User, 'id'>): Promise<NotificationSettings> {
		const record = await this.transactions
			.currentDatabase()
			.selectFrom('notification_settings')
			.select(['expiry_mail', 'expiry_push', 'security_push', 'cooking_push', 'household_cooking_push'])
			.where('user_id', '=', actor.id)
			.executeTakeFirst();

		return {
			expiryMail: record?.expiry_mail ?? true,
			expiryPush: record?.expiry_push ?? true,
			securityPush: record?.security_push ?? true,
			cookingPush: record?.cooking_push ?? true,
			householdCookingPush: record?.household_cooking_push ?? false,
		};
	}
}
