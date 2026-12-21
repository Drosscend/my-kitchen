import { setTimeout } from 'node:timers/promises';
import app from '@adonisjs/core/services/app';
import { TransactionManager } from '#shared/services/transaction_manager';

/**
 * Starts the second operation once the first one is done but has not
 * committed yet, and gives it the time to read what it would still see.
 */
export async function overlap<First, Second>(first: () => Promise<First>, second: () => Promise<Second>) {
	const transactions = await app.container.make(TransactionManager);
	const isDone = Promise.withResolvers<void>();

	const committed = transactions.run(async () => {
		await first();
		isDone.resolve();
		await setTimeout(150);
	});

	await isDone.promise;
	const result = await second();
	await committed;

	return result;
}
