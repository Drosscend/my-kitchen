import type { Kysely } from 'kysely';

/**
 * A used code names the session it opened and goes with it: were it only forgotten, the code could serve again.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema
		.createTable('phone_sign_in_codes')
		.addColumn('user_id', 'text', (column) => column.primaryKey().references('users.id').onDelete('cascade'))
		.addColumn('token_hash', 'text', (column) => column.notNull().unique())
		.addColumn('expires_at', 'timestamptz', (column) => column.notNull())
		.addColumn('session_id', 'text', (column) => column.unique().references('sessions.id').onDelete('cascade'))
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.dropTable('phone_sign_in_codes').execute();
}
