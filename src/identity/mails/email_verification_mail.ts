import { ApplicationMail, markedText, type MailContent, type MailRecipient } from '#shared/mails/application_mail';

export default class EmailVerificationMail extends ApplicationMail {
	constructor(
		recipient: MailRecipient,
		private readonly name: string,
		private readonly url: string,
	) {
		super(recipient);
	}

	protected content(): MailContent {
		const { i18n, name } = this;
		const highlight = i18n.t('emails.email_verification.highlight');

		return {
			subject: i18n.t('emails.email_verification.subject'),
			preheader: i18n.t('emails.email_verification.preheader'),
			title: markedText(i18n, 'emails.email_verification.title', { highlight }, { name }),
			lead: markedText(i18n, 'emails.email_verification.lead'),
			action: { label: i18n.t('emails.email_verification.action'), url: this.url },
			note: i18n.t('emails.email_verification.note'),
			showsLink: true,
			signature: i18n.t('emails.email_verification.signature'),
		};
	}
}
