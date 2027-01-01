import { sql, type Kysely } from 'kysely';

/**
 * No session is known for the devices added so far. Each browser still holds its subscription, and sends it again once
 * its user has signed in.
 */
export async function up(db: Kysely<unknown>) {
	await sql`delete from push_subscriptions`.execute(db);

	await db.schema
		.alterTable('push_subscriptions')
		.dropColumn('id')
		.dropColumn('user_id')
		.dropColumn('browser')
		.dropColumn('system')
		.dropColumn('created_at')
		.addColumn('session_id', 'text', (column) => column.primaryKey().references('sessions.id').onDelete('cascade'))
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await sql`delete from push_subscriptions`.execute(db);

	await db.schema
		.alterTable('push_subscriptions')
		.dropColumn('session_id')
		.addColumn('id', 'text', (column) => column.primaryKey())
		.addColumn('user_id', 'text', (column) => column.notNull().references('users.id').onDelete('cascade'))
		.addColumn('browser', 'text')
		.addColumn('system', 'text')
		.addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
		.execute();

	await db.schema.createIndex('push_subscriptions_user_id_index').on('push_subscriptions').column('user_id').execute();
}
