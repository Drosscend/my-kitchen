import type { Kysely } from 'kysely';

/**
 * Empty for the accounts opened so far too: everybody sees the welcome once.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema.alterTable('users').addColumn('welcomed_at', 'timestamptz').execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.alterTable('users').dropColumn('welcomed_at').execute();
}
