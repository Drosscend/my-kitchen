import i18nManager from '@adonisjs/i18n/services/main';
import { BaseMail } from '@adonisjs/mail';
import { appUrl } from '#config/app';
import type { Locale } from '#core/domain/locale';
import type { I18n } from '@adonisjs/i18n';

interface MarkedText {
	text: string;
	isMarked: boolean;
}

export interface MailContent {
	subject: string;
	preheader: string;
	title: MarkedText[];
	lead?: MarkedText[];
	facts?: { label: string; value: string }[];
	code?: string;
	comment?: string;
	advice?: string;
	action?: { label: string; url: string };
	note?: string;
	showsLink?: boolean;
	signature?: string;
	isAboutSecurity?: boolean;
}

/**
 * A private use character, which no text holds, stands for a marked value while the message is formatted.
 */
const MARK = '\uE000';

/**
 * The template puts the marked values forward, so the message comes in parts, in the order of the language.
 */
export function markedText(
	i18n: I18n,
	identifier: string,
	marks: Record<string, string> = {},
	values: Record<string, string> = {},
): MarkedText[] {
	const names = Object.keys(marks);
	const places = Object.fromEntries(names.map((name, index) => [name, `${MARK}${index}${MARK}`]));

	return i18n
		.t(identifier, { ...values, ...places })
		.split(MARK)
		.map((part, index) =>
			index % 2 === 1 ? { text: marks[names[Number(part)]], isMarked: true } : { text: part, isMarked: false },
		)
		.filter(({ text }) => text);
}

/**
 * A mail is written in the language of who receives it, not of the request that sends it.
 */
export interface MailRecipient {
	email: string;
	locale: Locale;
	timeZone: string;
}

export function formatMailDate(i18n: I18n, date: Date, timeZone: string) {
	return i18n.formatDate(date, {
		weekday: 'long',
		day: 'numeric',
		month: 'long',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
		timeZone,
	});
}

export abstract class ApplicationMail extends BaseMail {
	protected readonly i18n: I18n;

	constructor(protected readonly recipient: MailRecipient) {
		super();
		this.i18n = i18nManager.locale(recipient.locale);
	}

	protected abstract content(): MailContent;

	prepare() {
		const { i18n } = this;
		const { facts, action, isAboutSecurity, ...content } = this.content();

		// The queue renders the views later, out of JSON: they only receive texts.
		const mail = {
			...content,
			facts: facts?.map((fact) => ({ ...fact, line: i18n.t('emails.fact', fact) })),
			action: action && { ...action, line: i18n.t('emails.link', { label: action.label }) },
			adviceTitle: i18n.t('emails.not_you'),
			linkNotice: i18n.t('emails.link_fallback'),
			footer: i18n.t(isAboutSecurity ? 'emails.security_footer' : 'emails.tagline'),
			locale: i18n.locale,
			logoUrl: `${appUrl}/email-logo.png`,
		};

		this.message
			.to(this.recipient.email)
			.subject(content.subject)
			.htmlView('emails/message', mail)
			.textView('emails/message_text', mail);
	}
}
