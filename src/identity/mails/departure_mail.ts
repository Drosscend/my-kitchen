import { BaseMail } from '@adonisjs/mail';
import { appUrl } from '#config/app';
import { DEPARTURE_REASONS, type DepartureReason } from '#identity/domain/departure_reason';
import env from '#start/env';
import { formatDistance } from '#utils/dates';

/**
 * Tells the publisher why an account was deleted. It never says whose it
 * was: that person has just asked to be forgotten.
 */
export default class DepartureMail extends BaseMail {
	constructor(
		private readonly departure: {
			reason: DepartureReason;
			comment?: string;
			createdAt: Date;
			deletedAt: Date;
		},
	) {
		super();
	}

	prepare() {
		const { comment, createdAt, deletedAt } = this.departure;
		const subject = "Un compte vient d'être supprimé";
		const reason = DEPARTURE_REASONS[this.departure.reason];
		const age = formatDistance(createdAt, deletedAt);

		this.message
			.to(env.get('MAIL_FROM_ADDRESS'))
			.subject(subject)
			.htmlView('emails/departure', {
				subject,
				preheader: reason,
				logoUrl: `${appUrl}/email-logo.png`,
				facts: [
					{ label: 'Raison', value: reason },
					{ label: 'Âge du compte', value: age },
				],
				comment,
			})
			.text([`Raison : ${reason}`, `Âge du compte : ${age}`, ...(comment ? ['', comment] : [])].join('\n'));
	}
}
