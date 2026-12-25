import { sql, type Kysely } from 'kysely';

/**
 * The accounts opened so far read French and live by the clock of Paris, as the application did.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema
		.alterTable('users')
		.addColumn('locale', 'text', (column) => column.notNull().defaultTo('fr'))
		.addColumn('time_zone', 'text', (column) => column.notNull().defaultTo('Europe/Paris'))
		.execute();

	await db.schema
		.alterTable('users')
		.alterColumn('locale', (column) => column.dropDefault())
		.alterColumn('time_zone', (column) => column.dropDefault())
		.execute();

	await db.schema
		.alterTable('users')
		.addCheckConstraint('users_locale_check', sql`locale in ('fr', 'en', 'de', 'es', 'pt-BR', 'it', 'pl', 'nl')`)
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.alterTable('users').dropColumn('locale').dropColumn('time_zone').execute();
}
