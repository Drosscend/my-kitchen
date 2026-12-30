import type { Kysely } from 'kysely';

/**
 * One row holds every choice a household makes for its pantry. Dates were followed so far.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema.alterTable('spending_settings').renameTo('inventory_settings').execute();
	await db.schema.alterTable('inventory_settings').renameColumn('is_tracked', 'tracks_prices').execute();
	await db.schema
		.alterTable('inventory_settings')
		.addColumn('tracks_expiry', 'boolean', (column) => column.notNull().defaultTo(true))
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.alterTable('inventory_settings').dropColumn('tracks_expiry').execute();
	await db.schema.alterTable('inventory_settings').renameColumn('tracks_prices', 'is_tracked').execute();
	await db.schema.alterTable('inventory_settings').renameTo('spending_settings').execute();
}
