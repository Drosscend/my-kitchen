import { sql, type Kysely } from 'kysely';

/**
 * A notification of a household goes with the membership of whoever it tells.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema
		.createTable('notifications')
		.addColumn('id', 'text', (column) => column.primaryKey())
		.addColumn('user_id', 'text', (column) => column.notNull().references('users.id').onDelete('cascade'))
		.addColumn('household_id', 'text')
		.addColumn('type', 'text', (column) =>
			column
				.notNull()
				.check(
					sql`type in ('expiry_digest', 'household_cooking', 'password_changed', 'email_changed', 'google_linked', 'google_unlinked', 'application_connected')`,
				),
		)
		.addColumn('data', 'jsonb', (column) => column.notNull())
		.addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
		.addForeignKeyConstraint(
			'notifications_membership_fkey',
			['household_id', 'user_id'],
			'household_members',
			['household_id', 'user_id'],
			(constraint) => constraint.onDelete('cascade'),
		)
		.execute();

	await db.schema
		.createIndex('notifications_user_id_created_at_index')
		.on('notifications')
		.columns(['user_id', 'created_at'])
		.execute();

	await db.schema
		.createIndex('notifications_household_id_user_id_index')
		.on('notifications')
		.columns(['household_id', 'user_id'])
		.execute();

	await db.schema
		.createTable('notification_reads')
		.addColumn('user_id', 'text', (column) => column.primaryKey().references('users.id').onDelete('cascade'))
		.addColumn('read_until', 'timestamptz', (column) => column.notNull())
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.dropTable('notification_reads').execute();
	await db.schema.dropTable('notifications').execute();
}
