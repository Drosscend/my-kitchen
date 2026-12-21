import { BaseMail } from '@adonisjs/mail';
import { appUrl } from '#config/app';
import { formatSecurityMailDate } from '#identity/mails/security_mail_date';

const texts = {
	linked: {
		subject: 'Un compte Google est lié à ton compte',
		consequence: 'Il permet maintenant de se connecter à Mon Garde-Manger.',
		advice: 'Délie-le depuis ta page compte, puis change ton mot de passe.',
	},
	unlinked: {
		subject: 'Ton compte Google est délié',
		consequence: 'Tu te connectes maintenant avec ton adresse et ton mot de passe.',
		advice: 'Change ton mot de passe tout de suite depuis ta page compte.',
	},
};

export default class GoogleLinkMail extends BaseMail {
	constructor(
		private readonly recipient: string,
		private readonly change: keyof typeof texts,
		private readonly changedAt: Date,
	) {
		super();
	}

	prepare() {
		const { subject, consequence, advice } = texts[this.change];
		const date = formatSecurityMailDate(this.changedAt);
		const accountUrl = `${appUrl}/account`;

		this.message
			.to(this.recipient)
			.subject(subject)
			.htmlView('emails/google_link', {
				subject,
				preheader: consequence,
				logoUrl: `${appUrl}/email-logo.png`,
				consequence,
				advice,
				date,
				email: this.recipient,
				accountUrl,
			})
			.text(
				[
					`${subject}. ${consequence}`,
					`Compte ${this.recipient}, le ${date}.`,
					'',
					`Ce n'est pas toi ? ${advice}`,
					accountUrl,
				].join('\n'),
			);
	}
}
