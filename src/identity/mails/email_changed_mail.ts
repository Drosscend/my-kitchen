import { ApplicationMail, formatMailDate, markedText, type MailContent } from '#shared/mails/application_mail';
import type { I18n } from '@adonisjs/i18n';

export default class EmailChangedMail extends ApplicationMail {
	constructor(
		recipient: string,
		private readonly newEmail: string,
		private readonly changedAt: Date,
		i18n: I18n,
	) {
		super(recipient, i18n);
	}

	protected content(): MailContent {
		const { i18n, newEmail } = this;

		return {
			subject: i18n.t('emails.email_changed.subject'),
			preheader: i18n.t('emails.email_changed.preheader', { newEmail }),
			title: markedText(i18n, 'emails.email_changed.title', { highlight: i18n.t('emails.email_changed.highlight') }),
			lead: markedText(i18n, 'emails.email_changed.lead'),
			facts: [
				{ label: i18n.t('emails.email_changed.previous'), value: this.recipient },
				{ label: i18n.t('emails.email_changed.new'), value: newEmail },
				{ label: i18n.t('emails.date'), value: formatMailDate(i18n, this.changedAt) },
			],
			advice: i18n.t('emails.email_changed.advice'),
			isAboutSecurity: true,
		};
	}
}
