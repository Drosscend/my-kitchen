import type { Kysely } from 'kysely';

/**
 * A planned recipe puts what the pantry lacks on the shopping list. An item then knows who wants it: a member or the
 * pantry, the planned recipes, or both. A member may answer a need by buying less, or nothing at all.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema.alterTable('recipes').addColumn('planned_at', 'timestamptz').execute();

	await db.schema
		.alterTable('shopping_items')
		.addColumn('is_asked', 'boolean', (column) => column.notNull().defaultTo(true))
		.addColumn('is_needed', 'boolean', (column) => column.notNull().defaultTo(false))
		.addColumn('is_answered', 'boolean', (column) => column.notNull().defaultTo(false))
		.addColumn('needed_quantity', 'double precision')
		.addColumn('needed_unit', 'text')
		.addColumn('needed_container', 'text')
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema
		.alterTable('shopping_items')
		.dropColumn('is_asked')
		.dropColumn('is_needed')
		.dropColumn('is_answered')
		.dropColumn('needed_quantity')
		.dropColumn('needed_unit')
		.dropColumn('needed_container')
		.execute();

	await db.schema.alterTable('recipes').dropColumn('planned_at').execute();
}
