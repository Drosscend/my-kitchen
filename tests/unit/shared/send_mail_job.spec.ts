import app from '@adonisjs/core/services/app';
import emitter from '@adonisjs/core/services/emitter';
import logger from '@adonisjs/core/services/logger';
import mail from '@adonisjs/mail/services/main';
import { test } from '@japa/runner';
import { RegisterUser } from '#identity/actions/register_user';
import { RequestPasswordReset } from '#identity/actions/request_password_reset';
import { db } from '#shared/services/db';
import { queueWorker } from '#shared/services/queue_worker';
import { TransactionManager } from '#shared/services/transaction_manager';
import { resetState } from '#tests/helpers/state';
import { createUser, TEST_PASSWORD } from '#tests/helpers/users';
import type { NodeMailerMessage } from '@adonisjs/mail/types';

async function queueResetMail(email: string) {
	await createUser(email);
	const requestPasswordReset = await app.container.make(RequestPasswordReset);
	await requestPasswordReset.execute({ email });
}

function queuedJobs() {
	return db.selectFrom('queue_jobs').select(['status', 'data']).execute();
}

async function runWorker() {
	await db.updateTable('queue_jobs').set({ execute_at: 0 }).where('status', '=', 'delayed').execute();
	let cycle = await queueWorker.processCycle(['default']);

	while (cycle && cycle.type !== 'idle') {
		cycle = await queueWorker.processCycle(['default']);
	}

	await queueWorker.stop();
}

test.group('SendMailJob', (group) => {
	group.each.setup(async () => {
		await resetState();

		return () => mail.restore();
	});

	test('sends the mail that waits in the queue, its link unreadable until then', async ({ assert, cleanup }) => {
		await queueResetMail('ada@example.com');
		const [waiting] = await queuedJobs();
		const sent: { to: unknown; text: string }[] = [];

		cleanup(
			emitter.on('mail:sent', ({ message }) => {
				// SAFETY: every mail of the application writes its text as a string.
				sent.push({ to: message.to, text: message.text as string });
			}),
		);

		mail.fake();
		await runWorker();
		const remaining = await queuedJobs();

		assert.notInclude(waiting.data, 'reset-password');
		assert.notInclude(waiting.data, 'ada@example.com');
		assert.lengthOf(sent, 1);
		assert.deepEqual(sent[0].to, ['ada@example.com']);
		assert.match(sent[0].text, /\/reset-password\/\S+/);
		assert.isEmpty(remaining);
	});

	test('tries a refused mail again, sends the others, then logs that it gives up', async ({ assert, cleanup }) => {
		await queueResetMail('ada@example.com');
		await queueResetMail('grace@example.com');

		const { transport } = mail.fake();
		const send = transport.send.bind(transport);
		const attempts: string[] = [];

		transport.send = (message: NodeMailerMessage) => {
			// SAFETY: the mails of the application go to a list of plain addresses.
			const [recipient] = message.to as string[];
			attempts.push(recipient);

			return recipient === 'ada@example.com'
				? Promise.reject(Object.assign(new Error(`550 <${recipient}> refused`), { code: 'EENVELOPE' }))
				: send(message);
		};

		const logged: unknown[][] = [];
		const logError = logger.error;
		logger.error = (...values: unknown[]) => void logged.push(values);
		cleanup(() => {
			logger.error = logError;
		});

		await runWorker();
		const afterOneFailure = await queuedJobs();
		const loggedAfterOneFailure = logged.length;

		for (let retry = 1; retry <= 5; retry += 1) {
			await runWorker();
		}

		const remaining = await queuedJobs();

		assert.deepEqual(attempts.slice(0, 2).sort(), ['ada@example.com', 'grace@example.com']);
		assert.deepEqual(
			afterOneFailure.map(({ status }) => status),
			['delayed'],
		);
		assert.equal(loggedAfterOneFailure, 0);
		assert.lengthOf(attempts, 7);
		assert.isEmpty(remaining);
		assert.lengthOf(logged, 1);
		assert.include(JSON.stringify(logged), 'EENVELOPE');
		assert.notInclude(JSON.stringify(logged), 'ada@example.com');
	});

	test('keeps a mail with what it tells, or neither', async ({ assert }) => {
		const register = await app.container.make(RegisterUser);
		const transactions = await app.container.make(TransactionManager);
		const form = { name: 'Ada', password: TEST_PASSWORD, passwordConfirmation: TEST_PASSWORD };

		await assert.rejects(() =>
			transactions.run(async () => {
				await register.execute({ ...form, email: 'ada@example.com' });
				throw new Error('The rest of the transaction fails');
			}),
		);

		const afterFailure = await queuedJobs();
		await register.execute({ ...form, email: 'ada@example.com' });
		const afterSuccess = await queuedJobs();

		assert.lengthOf(afterFailure, 0);
		assert.lengthOf(afterSuccess, 1);
	});
});
