import encryption from '@adonisjs/core/services/encryption';
import logger from '@adonisjs/core/services/logger';
import mail from '@adonisjs/mail/services/main';
import { exponentialBackoff, Job } from '@adonisjs/queue';
import { kysely } from '@adonisjs/queue/drivers/kysely_adapter';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { DB } from '#types/db';
import type { MailerContract } from '@adonisjs/mail/types';
import type { JobOptions } from '@adonisjs/queue/types';

const transactions = new TransactionManager();

type CompiledMail = Parameters<MailerContract<never>['sendCompiled']>[0];

interface MailError extends Error {
	code?: string;
	responseCode?: number;
	cause?: MailError;
}

/**
 * The mails hold secret links, so they wait encrypted. The tries end within half an hour: the link that resets a
 * password is dead after one.
 */
export default class SendMailJob extends Job<string> {
	static override options: JobOptions = {
		maxRetries: 5,
		retry: { backoff: exponentialBackoff({ baseDelay: '1m', maxDelay: '16m' }) },
	};

	static queue(compiledMail: CompiledMail) {
		return this.dispatch(encryption.encrypt(compiledMail))
			.with(kysely<DB>(transactions.currentDatabase(), { dialect: 'postgres' }))
			.run();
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
