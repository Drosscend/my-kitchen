import encryption from '@adonisjs/core/services/encryption';
import logger from '@adonisjs/core/services/logger';
import mail from '@adonisjs/mail/services/main';
import { exponentialBackoff, Job } from '@adonisjs/queue';
import type { MailerContract } from '@adonisjs/mail/types';
import type { JobOptions } from '@adonisjs/queue/types';

type CompiledMail = Parameters<MailerContract<never>['sendCompiled']>[0];

interface MailError extends Error {
	code?: string;
	responseCode?: number;
	cause?: MailError;
}

/**
 * The mails hold secret links, of which the database keeps only hashes, so a
 * mail waits encrypted. It is tried for about half an hour: the link that
 * resets a password is dead after one.
 */
export default class SendMailJob extends Job<string> {
	static override options: JobOptions = {
		maxRetries: 5,
		retry: { backoff: exponentialBackoff({ baseDelay: '1m', maxDelay: '16m' }) },
	};

	static queue(compiledMail: CompiledMail) {
		return this.dispatch(encryption.encrypt(compiledMail)).run();
	}

	async execute() {
		const compiledMail = encryption.decrypt<CompiledMail>(this.payload);

		if (!compiledMail) {
			throw new Error('The queued mail cannot be decrypted');
		}

		await mail.use().sendCompiled(compiledMail);
	}

	/**
	 * The message of an SMTP error names the recipient, so only its codes are logged.
	 */
	override async failed(error: MailError) {
		const { name, code, responseCode } = error.cause ?? error;
		logger.error({ name, code, responseCode }, 'a mail was never sent');
	}
}
