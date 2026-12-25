import { appUrl } from '#config/app';
import { ApplicationMail, formatMailDate, markedText, type MailContent } from '#shared/mails/application_mail';
import type { I18n } from '@adonisjs/i18n';

export default class PasswordChangedMail extends ApplicationMail {
	constructor(
		recipient: string,
		private readonly changedAt: Date,
		i18n: I18n,
	) {
		super(recipient, i18n);
	}

	protected content(): MailContent {
		const { i18n } = this;
		const highlight = i18n.t('emails.password_changed.highlight');

		return {
			subject: i18n.t('emails.password_changed.subject'),
			preheader: i18n.t('emails.password_changed.preheader'),
			title: markedText(i18n, 'emails.password_changed.title', { highlight }),
			facts: [
				{ label: i18n.t('emails.date'), value: formatMailDate(i18n, this.changedAt) },
				{ label: i18n.t('emails.account'), value: this.recipient },
			],
			advice: i18n.t('emails.password_changed.advice'),
			action: { label: i18n.t('emails.password_changed.action'), url: `${appUrl}/forgot-password` },
			isAboutSecurity: true,
		};
	}
}
