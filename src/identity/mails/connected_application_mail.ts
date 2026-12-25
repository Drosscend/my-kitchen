import { appUrl } from '#config/app';
import { ApplicationMail, formatMailDate, markedText, type MailContent } from '#shared/mails/application_mail';
import type { I18n } from '@adonisjs/i18n';

export default class ConnectedApplicationMail extends ApplicationMail {
	constructor(
		recipient: string,
		private readonly clientName: string,
		private readonly authorizedAt: Date,
		i18n: I18n,
	) {
		super(recipient, i18n);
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
					value: formatMailDate(i18n, this.authorizedAt),
				},
				{
					label: i18n.t('emails.connected_application.access'),
					value: i18n.t('emails.connected_application.access_detail'),
				},
			],
			advice: i18n.t('emails.connected_application.advice'),
			action: { label: i18n.t('emails.connected_application.action'), url: `${appUrl}/account` },
			isAboutSecurity: true,
		};
	}
}
