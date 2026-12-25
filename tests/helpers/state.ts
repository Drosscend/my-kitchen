import limiter from '@adonisjs/limiter/services/main';
import { resetDatabase } from '#tests/helpers/database';

/**
 * Functional tests share one process: rows and throttle counters must not leak into the next one.
 */
export async function resetState() {
	await resetDatabase();
	await limiter.clear();
}
