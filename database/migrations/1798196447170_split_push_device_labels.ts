import { sql, type Kysely } from 'kysely';

/**
 * The browser and the system of a device replace "Chrome sur Windows", so each language writes its own sentence.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema.alterTable('push_subscriptions').addColumn('browser', 'text').addColumn('system', 'text').execute();

	await sql`
		update push_subscriptions set
			browser = nullif(split_part(label, ' sur ', 1), 'Navigateur'),
			system = nullif(split_part(label, ' sur ', 2), '')
	`.execute(db);

	await db.schema.alterTable('push_subscriptions').dropColumn('label').execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.alterTable('push_subscriptions').addColumn('label', 'text').execute();
	await sql`update push_subscriptions set label = concat_ws(' sur ', coalesce(browser, 'Navigateur'), system)`.execute(
		db,
	);

	await db.schema
		.alterTable('push_subscriptions')
		.alterColumn('label', (column) => column.setNotNull())
		.dropColumn('browser')
		.dropColumn('system')
		.execute();
}
