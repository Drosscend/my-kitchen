import type { ExpiryDigest } from '#notifications/domain/expiry_alert';
import type { I18n } from '@adonisjs/i18n';

export function expiryDigestHeadline(i18n: I18n, { ingredientName, counts }: ExpiryDigest) {
	const total = counts.reduce((sum, { count }) => sum + count, 0);

	return i18n.t('push.expiry.headline', { name: ingredientName, others: total - 1 });
}

export function expiryDigestSummary(i18n: I18n, { counts }: ExpiryDigest) {
	return counts.map(({ status, count }) => i18n.t(`push.expiry.count.${status}`, { count })).join(', ');
}
