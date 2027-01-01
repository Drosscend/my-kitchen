import { deviceName } from '#identity/services/device_name';
import { inventoryPathOf } from '#notifications/domain/expiry_alert';
import { expiryDigestHeadline, expiryDigestSummary } from '#notifications/mails/expiry_digest_texts';
import type { NotificationContent } from '#notifications/domain/notification';
import type { PushMessage } from '#notifications/services/push_sender';
import type { I18n } from '@adonisjs/i18n';

export function notificationMessage(i18n: I18n, content: NotificationContent): PushMessage {
	switch (content.type) {
		case 'expiry_digest':
			return {
				title: expiryDigestHeadline(i18n, content),
				body: expiryDigestSummary(i18n, content),
				url: inventoryPathOf(content),
			};
		case 'household_cooking':
			return {
				title: content.recipeTitle,
				body: i18n.t('push.cooking.other_member', { name: content.memberName }),
				url: `/cook/${content.code}`,
			};
		case 'member_joined':
		case 'member_left':
			return {
				title: i18n.t(`push.household.${content.type}.title`, {
					name: content.memberName,
					household: content.household.name,
				}),
				body: i18n.t(`push.household.${content.type}.body`),
				url: `/households/${content.household.id}`,
			};
		case 'membership_ended':
			return {
				title: i18n.t('push.household.membership_ended.title', { household: content.householdName }),
				body: i18n.t('push.household.membership_ended.body'),
				url: '/inventory',
			};
		case 'password_changed':
		case 'email_changed':
		case 'google_linked':
		case 'google_unlinked':
		case 'application_connected': {
			const { type, ...values } = content;

			return {
				title: i18n.t(`push.security.${type}.title`, values),
				body: i18n.t(`push.security.${type}.body`, values),
				url: type === 'application_connected' ? '/account/assistants' : '/account/connection',
			};
		}

		case 'phone_signed_in':
			return {
				title: i18n.t('push.security.phone_signed_in.title', { device: deviceName(i18n, content) }),
				body: i18n.t('push.security.phone_signed_in.body'),
				url: '/account/devices',
			};
	}
}
