import { appUrl } from '#config/app';
import { ApplicationMail, formatMailDate, markedText, type MailContent } from '#shared/mails/application_mail';
import type { I18n } from '@adonisjs/i18n';

export default class GoogleLinkMail extends ApplicationMail {
	constructor(
		recipient: string,
		private readonly change: 'linked' | 'unlinked',
		private readonly changedAt: Date,
		i18n: I18n,
	) {
		super(recipient, i18n);
	}

	protected content(): MailContent {
		const { i18n, change } = this;

		return {
			subject: i18n.t(`emails.google_${change}.subject`),
			preheader: i18n.t(`emails.google_${change}.consequence`),
			title: markedText(i18n, `emails.google_${change}.subject`),
			lead: markedText(i18n, `emails.google_${change}.consequence`),
			facts: [
				{ label: i18n.t('emails.date'), value: formatMailDate(i18n, this.changedAt) },
				{ label: i18n.t('emails.account'), value: this.recipient },
			],
			advice: i18n.t(`emails.google_${change}.advice`),
			action: { label: i18n.t('emails.open_account'), url: `${appUrl}/account` },
			isAboutSecurity: true,
		};
	}
}
