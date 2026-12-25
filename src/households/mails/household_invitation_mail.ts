import { ApplicationMail, markedText, type MailContent } from '#shared/mails/application_mail';
import type { I18n } from '@adonisjs/i18n';

export default class HouseholdInvitationMail extends ApplicationMail {
	constructor(
		recipient: string,
		private readonly invitation: { inviterName: string; householdName: string; url: string },
		i18n: I18n,
	) {
		super(recipient, i18n);
	}

	protected content(): MailContent {
		const { i18n } = this;
		const { inviterName: inviter, householdName: household, url } = this.invitation;

		return {
			subject: i18n.t('emails.household_invitation.subject', { inviter, household }),
			preheader: i18n.t('emails.household_invitation.preheader'),
			title: markedText(i18n, 'emails.household_invitation.title', { household }, { inviter }),
			lead: markedText(i18n, 'emails.household_invitation.lead'),
			action: { label: i18n.t('emails.household_invitation.action'), url },
			note: i18n.t('emails.household_invitation.note', { inviter }),
			showsLink: true,
		};
	}
}
