import { ApplicationMail, markedText, type MailContent, type MailRecipient } from '#shared/mails/application_mail';

export default class EmailCodeMail extends ApplicationMail {
	constructor(
		recipient: MailRecipient,
		private readonly name: string,
		private readonly code: string,
	) {
		super(recipient);
	}

	protected content(): MailContent {
		const { i18n, name, code } = this;
		const highlight = i18n.t('emails.email_code.highlight');

		return {
			subject: i18n.t('emails.email_code.subject', { code }),
			preheader: i18n.t('emails.email_code.preheader'),
			title: markedText(i18n, 'emails.email_code.title', { highlight }, { name }),
			lead: markedText(i18n, 'emails.email_code.lead'),
			code,
			note: i18n.t('emails.email_code.note'),
			signature: i18n.t('emails.email_code.signature'),
		};
	}
}
