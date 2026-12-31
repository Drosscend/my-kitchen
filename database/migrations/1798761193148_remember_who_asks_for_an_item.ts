import { sql, type Kysely } from 'kysely';

/**
 * Nobody recorded who asked for the items already listed: as those of a member, none leaves on its own.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema.alterTable('shopping_items').addColumn('asked_by', 'text').execute();
	await sql`update shopping_items set asked_by = 'member' where is_asked`.execute(db);
	await db.schema
		.alterTable('shopping_items')
		.addCheckConstraint('shopping_items_asked_by_check', sql`asked_by in ('member', 'pantry')`)
		.execute();
	await db.schema.alterTable('shopping_items').dropColumn('is_asked').execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema
		.alterTable('shopping_items')
		.addColumn('is_asked', 'boolean', (column) => column.notNull().defaultTo(true))
		.execute();
	await sql`update shopping_items set is_asked = asked_by is not null`.execute(db);
	await db.schema.alterTable('shopping_items').dropColumn('asked_by').execute();
}
