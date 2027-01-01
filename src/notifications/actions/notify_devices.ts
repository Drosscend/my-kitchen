import { inject } from '@adonisjs/core';
import logger from '@adonisjs/core/services/logger';
import i18nManager from '@adonisjs/i18n/services/main';
import { defaultLocale } from '#core/domain/locale';
import { UserProfilesQuery } from '#identity/queries/user_profiles_query';
import { NotificationSettingsQuery } from '#notifications/queries/notification_settings_query';
import { PushSubscriptionRepository } from '#notifications/repositories/push_subscription_repository';
import { PushSender, type PushMessage } from '#notifications/services/push_sender';
import type { UserIdentifier } from '#identity/domain/user_identifier';
import type { I18n } from '@adonisjs/i18n';

export interface NotifyDevicesParams {
	userId: UserIdentifier;
	alert: 'expiry' | 'security' | 'cooking' | 'householdCooking' | 'invitation' | 'household' | 'announcement';
	message: (i18n: I18n) => PushMessage;
	exceptDeviceId?: string;
}

/**
 * A started recipe is old news after a quarter of an hour: a device offline longer never shows it.
 */
const COOKING_TTL_SECONDS = 15 * 60;

/**
 * A failure is logged and skipped, so a push never fails the change that triggered it.
 */
@inject()
export class NotifyDevices {
	constructor(
		private readonly settings: NotificationSettingsQuery,
		private readonly subscriptions: PushSubscriptionRepository,
		private readonly sender: PushSender,
		private readonly profiles: UserProfilesQuery,
	) {}

	async execute(params: NotifyDevicesParams) {
		if (!this.sender.isEnabled) {
			return 0;
		}

		const settings = await this.settings.execute({ id: params.userId.toString() });

		const isOn = {
			expiry: settings.expiryPush,
			security: settings.securityPush,
			cooking: settings.cookingPush,
			householdCooking: settings.householdCookingPush,
			invitation: settings.invitationPush,
			household: settings.householdPush,
			announcement: settings.announcementPush,
		}[params.alert];

		if (!isOn) {
			return 0;
		}

		const ttlSeconds =
			params.alert === 'cooking' || params.alert === 'householdCooking' ? COOKING_TTL_SECONDS : undefined;

		const userSubscriptions = await this.subscriptions.findForUser(params.userId);
		const subscriptions = userSubscriptions.filter((subscription) => subscription.deviceId !== params.exceptDeviceId);

		if (subscriptions.length === 0) {
			return 0;
		}

		const profiles = await this.profiles.execute([params.userId]);
		const message = params.message(i18nManager.locale(profiles.get(params.userId.toString())?.locale ?? defaultLocale));

		const reached = await Promise.all(
			subscriptions.map(async (subscription) => {
				try {
					const delivery = await this.sender.send(subscription, message, ttlSeconds);

					if (delivery === 'gone') {
						await this.subscriptions.removeByEndpoint(subscription.endpoint);

						return false;
					}

					return true;
				} catch (error) {
					logger.error({ err: error, userId: params.userId.toString() }, 'push failed');

					return false;
				}
			}),
		);

		return reached.filter(Boolean).length;
	}
}
