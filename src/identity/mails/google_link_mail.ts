import { appUrl } from '#config/app';
import {
	ApplicationMail,
	formatMailDate,
	markedText,
	type MailContent,
	type MailRecipient,
} from '#shared/mails/application_mail';

export default class GoogleLinkMail extends ApplicationMail {
	constructor(
		recipient: MailRecipient,
		private readonly change: 'linked' | 'unlinked',
		private readonly changedAt: Date,
	) {
		super(recipient);
	}

	protected content(): MailContent {
		const { i18n, change } = this;

		return {
			subject: i18n.t(`emails.google_${change}.subject`),
			preheader: i18n.t(`emails.google_${change}.consequence`),
			title: markedText(i18n, `emails.google_${change}.subject`),
			lead: markedText(i18n, `emails.google_${change}.consequence`),
			facts: [
				{ label: i18n.t('emails.date'), value: formatMailDate(i18n, this.changedAt, this.recipient.timeZone) },
				{ label: i18n.t('emails.account'), value: this.recipient.email },
			],
			advice: i18n.t(`emails.google_${change}.advice`),
			action: { label: i18n.t('emails.open_account'), url: `${appUrl}/account/connection` },
			isAboutSecurity: true,
		};
	}
}
