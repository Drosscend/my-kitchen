import { ApplicationMail, markedText, type MailContent } from '#shared/mails/application_mail';
import type { I18n } from '@adonisjs/i18n';

export default class EmailChangeMail extends ApplicationMail {
	constructor(
		recipient: string,
		private readonly url: string,
		private readonly currentEmail: string,
		i18n: I18n,
	) {
		super(recipient, i18n);
	}

	protected content(): MailContent {
		const { i18n } = this;

		return {
			subject: i18n.t('emails.email_change.subject'),
			preheader: i18n.t('emails.email_change.preheader'),
			title: markedText(i18n, 'emails.email_change.title', { highlight: i18n.t('emails.email_change.highlight') }),
			lead: markedText(i18n, 'emails.email_change.lead', {
				newEmail: this.recipient,
				currentEmail: this.currentEmail,
			}),
			action: { label: i18n.t('emails.email_change.action'), url: this.url },
			note: i18n.t('emails.email_change.note'),
			showsLink: true,
		};
	}
}
