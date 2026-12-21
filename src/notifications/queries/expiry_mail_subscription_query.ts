import { inject } from '@adonisjs/core';
import { UserProfilesQuery } from '#identity/queries/user_profiles_query';
import { readUnsubscribeToken } from '#notifications/domain/unsubscribe_token';
import { NotificationSettingsQuery } from '#notifications/queries/notification_settings_query';

/**
 * Whether the account an unsubscribe link was signed for still gets the
 * morning mail: null for a forged link, off for a deleted account.
 */
@inject()
export class ExpiryMailSubscriptionQuery {
	constructor(
		private readonly profiles: UserProfilesQuery,
		private readonly settings: NotificationSettingsQuery,
	) {}

	async execute(token: string) {
		const userId = readUnsubscribeToken(token);

		if (!userId) {
			return null;
		}

		const profiles = await this.profiles.execute([userId]);
		const settings = await this.settings.execute({ id: userId.toString() });

		return { isSubscribed: profiles.has(userId.toString()) && settings.expiryMail };
	}
}
