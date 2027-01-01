import type { Kysely } from 'kysely';

export async function up(db: Kysely<unknown>) {
	await db.schema
		.createTable('sessions')
		.addColumn('id', 'text', (column) => column.primaryKey())
		.addColumn('user_id', 'text', (column) => column.notNull().references('users.id').onDelete('cascade'))
		.addColumn('browser', 'text')
		.addColumn('system', 'text')
		.addColumn('last_used_at', 'timestamptz', (column) => column.notNull())
		.execute();

	await db.schema.createIndex('sessions_user_id_index').on('sessions').column('user_id').execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.dropTable('sessions').execute();
}
