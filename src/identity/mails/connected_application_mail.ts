import { appUrl } from '#config/app';
import {
	ApplicationMail,
	formatMailDate,
	markedText,
	type MailContent,
	type MailRecipient,
} from '#shared/mails/application_mail';

export default class ConnectedApplicationMail extends ApplicationMail {
	constructor(
		recipient: MailRecipient,
		private readonly clientName: string,
		private readonly authorizedAt: Date,
	) {
		super(recipient);
	}

	protected content(): MailContent {
		const { i18n, clientName } = this;

		return {
			subject: i18n.t('emails.connected_application.subject', { client: clientName }),
			preheader: i18n.t('emails.connected_application.preheader'),
			title: markedText(i18n, 'emails.connected_application.title', { client: clientName }),
			lead: markedText(i18n, 'emails.connected_application.lead'),
			facts: [
				{ label: i18n.t('emails.connected_application.application'), value: clientName },
				{
					label: i18n.t('emails.connected_application.authorized_on'),
					value: formatMailDate(i18n, this.authorizedAt, this.recipient.timeZone),
				},
				{
					label: i18n.t('emails.connected_application.access'),
					value: i18n.t('emails.connected_application.access_detail'),
				},
			],
			advice: i18n.t('emails.connected_application.advice'),
			action: { label: i18n.t('emails.connected_application.action'), url: `${appUrl}/account/assistants` },
			isAboutSecurity: true,
		};
	}
}
