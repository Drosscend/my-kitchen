import EmailCodeMail from '#identity/mails/email_code_mail';
import type { BaseMail, FakeMailer } from '@adonisjs/mail';

/**
 * The fake mailer captures class based mails before they are built.
 */
export async function queuedMessage(mailer: FakeMailer) {
	const [queued] = mailer.mails.queued();

	if (!queued) {
		throw new Error('No mail was queued');
	}

	await queued.build();

	return queued.message;
}

export async function queuedMessageOf(mailer: FakeMailer, mailClass: abstract new (...args: never[]) => BaseMail) {
	const [queued] = mailer.mails.queued((sent) => sent instanceof mailClass);

	if (!queued) {
		throw new Error(`No ${mailClass.name} was queued`);
	}

	await queued.build();

	return queued.message;
}

export async function queuedLink(mailer: FakeMailer, pattern: RegExp) {
	const message = await queuedMessage(mailer);
	// SAFETY: every mail of the application writes its text as a string.
	const text = message.nodeMailerMessage.text as string;
	const match = text.match(pattern);

	if (!match) {
		throw new Error(`No link matching ${pattern} in the queued mail`);
	}

	return match[1];
}

export async function emailCode(mailer: FakeMailer) {
	const message = await queuedMessageOf(mailer, EmailCodeMail);
	// SAFETY: every mail of the application has a text for a subject.
	const subject = message.nodeMailerMessage.subject as string;

	return subject.slice(0, 6);
}
