import { sql, type Kysely } from 'kysely';

export async function up(db: Kysely<unknown>) {
	await db.schema
		.alterTable('notification_settings')
		.addColumn('invitation_push', 'boolean', (column) => column.notNull().defaultTo(true))
		.addColumn('household_push', 'boolean', (column) => column.notNull().defaultTo(true))
		.execute();

	await db.schema.alterTable('notifications').dropConstraint('notifications_type_check').execute();
	await db.schema
		.alterTable('notifications')
		.addCheckConstraint(
			'notifications_type_check',
			sql`type in ('expiry_digest', 'household_cooking', 'member_joined', 'member_left', 'membership_ended', 'password_changed', 'email_changed', 'google_linked', 'google_unlinked', 'application_connected')`,
		)
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await sql`delete from notifications where type in ('member_joined', 'member_left', 'membership_ended')`.execute(db);
	await db.schema.alterTable('notifications').dropConstraint('notifications_type_check').execute();
	await db.schema
		.alterTable('notifications')
		.addCheckConstraint(
			'notifications_type_check',
			sql`type in ('expiry_digest', 'household_cooking', 'password_changed', 'email_changed', 'google_linked', 'google_unlinked', 'application_connected')`,
		)
		.execute();

	await db.schema
		.alterTable('notification_settings')
		.dropColumn('invitation_push')
		.dropColumn('household_push')
		.execute();
}
