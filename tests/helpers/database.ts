import { db } from '#shared/services/db';
import { migrator } from '#shared/services/migrator';

export async function migrateTestDatabase() {
	const { error } = await migrator.migrateToLatest();

	if (error) {
		throw error;
	}
}

/**
 * Every other table hangs off users or households through cascading foreign keys.
 */
export async function resetDatabase() {
	await db.deleteFrom('queue_jobs').execute();
	await db.deleteFrom('oauth_models').execute();
	await db.deleteFrom('cooking_sessions').execute();
	await db.deleteFrom('announcements').execute();
	await db.deleteFrom('users').execute();
	await db.deleteFrom('households').execute();
}
