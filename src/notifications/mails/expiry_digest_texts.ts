import { groupExpiryAlerts, type ExpiryAlert } from '#notifications/domain/expiry_alert';
import type { I18n } from '@adonisjs/i18n';

export function expiryDigestHeadline(i18n: I18n, alerts: ExpiryAlert[]) {
	const [first] = groupExpiryAlerts(alerts)[0].alerts;

	return i18n.t('push.expiry.headline', { name: first.ingredientName, others: alerts.length - 1 });
}

export function expiryDigestSummary(i18n: I18n, alerts: ExpiryAlert[]) {
	return groupExpiryAlerts(alerts)
		.map((group) => i18n.t(`push.expiry.count.${group.status}`, { count: group.alerts.length }))
		.join(', ');
}
