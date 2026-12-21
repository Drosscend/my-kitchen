import type { Kysely } from 'kysely';

/**
 * A batch pushed to the devices of a user whose mail failed: the next
 * digest mails it without pushing it again. The mail of the existing
 * notices went out.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema
		.alterTable('expiry_notices')
		.addColumn('is_mail_pending', 'boolean', (column) => column.notNull().defaultTo(false))
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.alterTable('expiry_notices').dropColumn('is_mail_pending').execute();
}
