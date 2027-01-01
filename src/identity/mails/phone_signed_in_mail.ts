import { appUrl } from '#config/app';
import { deviceName } from '#identity/services/device_name';
import {
	ApplicationMail,
	formatMailDate,
	markedText,
	type MailContent,
	type MailRecipient,
} from '#shared/mails/application_mail';
import type { Device } from '#identity/domain/device';

export default class PhoneSignedInMail extends ApplicationMail {
	constructor(
		recipient: MailRecipient,
		private readonly device: Device,
		private readonly signedInAt: Date,
	) {
		super(recipient);
	}

	protected content(): MailContent {
		const { i18n } = this;

		return {
			subject: i18n.t('emails.phone_signed_in.subject'),
			preheader: i18n.t('emails.phone_signed_in.lead'),
			title: markedText(i18n, 'emails.phone_signed_in.subject'),
			lead: markedText(i18n, 'emails.phone_signed_in.lead'),
			facts: [
				{ label: i18n.t('emails.phone_signed_in.phone'), value: deviceName(i18n, this.device) },
				{ label: i18n.t('emails.date'), value: formatMailDate(i18n, this.signedInAt, this.recipient.timeZone) },
			],
			advice: i18n.t('emails.phone_signed_in.advice'),
			action: { label: i18n.t('emails.phone_signed_in.action'), url: `${appUrl}/account/devices` },
			isAboutSecurity: true,
		};
	}
}
