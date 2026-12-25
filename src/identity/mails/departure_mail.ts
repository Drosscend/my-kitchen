import { DateTime } from 'luxon';
import { defaultLocale } from '#core/domain/locale';
import { defaultTimeZone } from '#core/domain/time_zone';
import { ApplicationMail, markedText, type MailContent } from '#shared/mails/application_mail';
import env from '#start/env';
import type { DepartureReason } from '#identity/domain/departure_reason';

interface Departure {
	reason: DepartureReason;
	comment?: string;
	createdAt: Date;
	deletedAt: Date;
}

/**
 * It never says whose account it was: that person has just asked to be forgotten.
 */
export default class DepartureMail extends ApplicationMail {
	constructor(private readonly departure: Departure) {
		super({ email: env.get('MAIL_FROM_ADDRESS'), locale: defaultLocale, timeZone: defaultTimeZone });
	}

	protected content(): MailContent {
		const { i18n } = this;
		const { comment, createdAt, deletedAt } = this.departure;

		const opened = DateTime.fromJSDate(createdAt).toRelative({
			base: DateTime.fromJSDate(deletedAt),
			locale: i18n.locale,
		});

		const reason = i18n.t(`account.departure_reasons.${this.departure.reason}`);

		return {
			subject: i18n.t('emails.departure.subject'),
			preheader: reason,
			title: markedText(i18n, 'emails.departure.subject'),
			facts: [
				{ label: i18n.t('emails.departure.reason'), value: reason },
				{ label: i18n.t('emails.departure.opened'), value: opened ?? '' },
			],
			comment,
		};
	}
}
