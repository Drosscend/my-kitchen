import i18nManager from '@adonisjs/i18n/services/main';
import { BaseMail } from '@adonisjs/mail';
import { appUrl } from '#config/app';
import { capitalize } from '#core/text';
import {
	groupExpiryAlerts,
	type ExpiryAlert,
	type HouseholdExpiryAlerts,
	type ExpiryAlertStatus,
} from '#notifications/domain/expiry_alert';
import { expiryDigestHeadline, expiryDigestSummary } from '#notifications/mails/expiry_digest_texts';
import { markedText, type MailRecipient } from '#shared/mails/application_mail';
import type { I18n } from '@adonisjs/i18n';

const swatches = {
	expired: { dot: '#e2684a', stampBackground: '#fde6dd', stampColor: '#8a2a15' },
	soon: { dot: '#e9b949', stampBackground: '#fff1c4', stampColor: '#6a4700' },
	check: { dot: '#b08a45', stampBackground: '#f3e7cf', stampColor: '#6e5320' },
} satisfies Record<ExpiryAlertStatus, { dot: string; stampBackground: string; stampColor: string }>;

function relativeDay(i18n: I18n, daysLeft: number) {
	return daysLeft < 0
		? i18n.t('emails.expiry_digest.relative_past_day', { daysPast: -daysLeft })
		: i18n.t('emails.expiry_digest.relative_day', { daysLeft });
}

function describe(i18n: I18n, alert: ExpiryAlert) {
	const quantity = i18n.formatNumber(alert.quantity, { maximumFractionDigits: 2 });
	const unit = i18n.t(`catalog.units.${alert.unit}`, { count: alert.quantity });

	return {
		name: alert.ingredientName,
		detail: `${quantity} ${unit} · ${relativeDay(i18n, alert.daysLeft)}`,
		stamp: `${i18n.t(`catalog.expiry_kinds.${alert.expiryKind}`)} ${i18n.formatDate(alert.expiresOn, { day: '2-digit', month: '2-digit', timeZone: 'utc' })}`,
	};
}

function sectionsOf(i18n: I18n, alerts: ExpiryAlert[]) {
	return groupExpiryAlerts(alerts).map((group) => ({
		...swatches[group.status],
		title: i18n.t(`push.expiry.status.${group.status}`),
		items: group.alerts.map((alert) => describe(i18n, alert)),
	}));
}

export default class ExpiryDigestMail extends BaseMail {
	constructor(
		private readonly recipient: MailRecipient,
		private readonly digest: { households: HouseholdExpiryAlerts[]; inventoryPath: string; unsubscribeToken: string },
	) {
		super();
	}

	prepare() {
		const i18n = i18nManager.locale(this.recipient.locale);
		const alerts = this.digest.households.flatMap((household) => household.alerts);

		const households = this.digest.households.map((household) => ({
			name: household.householdName,
			url: `${appUrl}/households/${household.householdId}/inventory`,
			sections: sectionsOf(i18n, household.alerts),
		}));

		const texts = {
			action: i18n.t('emails.expiry_digest.action'),
			note: i18n.t('emails.expiry_digest.note'),
			reason: i18n.t('emails.expiry_digest.reason'),
			unsubscribe: i18n.t('emails.expiry_digest.unsubscribe'),
		};

		const isNamed = households.length > 1;
		const subject = expiryDigestHeadline(i18n, alerts);
		const preheader = expiryDigestSummary(i18n, alerts);

		const date = i18n.formatDate(new Date(), {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			timeZone: this.recipient.timeZone,
		});

		const title = markedText(i18n, 'emails.expiry_digest.title', {
			highlight: i18n.t('emails.expiry_digest.highlight'),
		});

		const inventoryUrl = `${appUrl}${this.digest.inventoryPath}`;
		const unsubscribeUrl = `${appUrl}/notifications/unsubscribe/${this.digest.unsubscribeToken}`;

		this.message
			.to(this.recipient.email)
			.subject(subject)
			.listUnsubscribe(unsubscribeUrl, { oneClick: true })
			.htmlView('emails/expiry_digest', {
				locale: i18n.locale,
				texts,
				subject,
				title,
				preheader,
				logoUrl: `${appUrl}/email-logo.png`,
				date: capitalize(date),
				households,
				isNamed,
				inventoryUrl,
				unsubscribeUrl,
			})
			.text(
				[
					i18n.t('emails.link', { label: title.map(({ text }) => text).join('') }),
					...households.flatMap((household) => [
						...(isNamed
							? ['', i18n.t('emails.fact', { label: household.name.toUpperCase(), value: household.url })]
							: []),
						...household.sections.flatMap((section) => [
							'',
							section.title,
							...section.items.map((item) => `- ${item.name}, ${item.stamp} (${item.detail})`),
						]),
					]),
					'',
					i18n.t('emails.fact', { label: texts.action, value: inventoryUrl }),
					'',
					`${texts.reason} ${i18n.t('emails.fact', { label: texts.unsubscribe, value: unsubscribeUrl })}`,
				].join('\n'),
			);
	}
}
