import { sql, type Kysely } from 'kysely';

export async function up(db: Kysely<unknown>) {
	await db.schema.alterTable('notifications').dropConstraint('notifications_type_check').execute();
	await db.schema
		.alterTable('notifications')
		.addCheckConstraint(
			'notifications_type_check',
			sql`type in ('expiry_digest', 'household_cooking', 'member_joined', 'member_left', 'membership_ended', 'password_changed', 'email_changed', 'google_linked', 'google_unlinked', 'application_connected', 'phone_signed_in')`,
		)
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await sql`delete from notifications where type = 'phone_signed_in'`.execute(db);
	await db.schema.alterTable('notifications').dropConstraint('notifications_type_check').execute();
	await db.schema
		.alterTable('notifications')
		.addCheckConstraint(
			'notifications_type_check',
			sql`type in ('expiry_digest', 'household_cooking', 'member_joined', 'member_left', 'membership_ended', 'password_changed', 'email_changed', 'google_linked', 'google_unlinked', 'application_connected')`,
		)
		.execute();
}
