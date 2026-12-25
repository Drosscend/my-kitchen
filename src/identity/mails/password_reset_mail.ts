import { ApplicationMail, markedText, type MailContent } from '#shared/mails/application_mail';
import type { I18n } from '@adonisjs/i18n';

export default class PasswordResetMail extends ApplicationMail {
	constructor(
		recipient: string,
		private readonly url: string,
		i18n: I18n,
	) {
		super(recipient, i18n);
	}

	protected content(): MailContent {
		const { i18n } = this;

		return {
			subject: i18n.t('emails.password_reset.subject'),
			preheader: i18n.t('emails.password_reset.preheader'),
			title: markedText(i18n, 'emails.password_reset.title', { highlight: i18n.t('emails.password_reset.highlight') }),
			lead: markedText(i18n, 'emails.password_reset.lead'),
			action: { label: i18n.t('emails.password_reset.action'), url: this.url },
			note: i18n.t('emails.password_reset.note'),
			showsLink: true,
		};
	}
}
