import { sql, type Kysely } from 'kysely';

/**
 * The same values as an ingredient. Every item was written from the
 * catalog, whose values did not change since the shopping list exists.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema
		.alterTable('shopping_items')
		.addCheckConstraint(
			'shopping_items_unit_check',
			sql`unit in ('g', 'kg', 'mL', 'L', 'unit', 'piece', 'packet', 'box')`,
		)
		.execute();
	await db.schema
		.alterTable('shopping_items')
		.addCheckConstraint(
			'shopping_items_category_check',
			sql`category in ('vegetables', 'fruits', 'meat', 'fish', 'dairy', 'bakery', 'meals', 'starches', 'canned', 'condiments', 'spices', 'sweets', 'drinks', 'other')`,
		)
		.execute();
	await db.schema
		.alterTable('shopping_items')
		.addCheckConstraint('shopping_items_state_check', sql`state in ('fresh', 'frozen', 'dry')`)
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.alterTable('shopping_items').dropConstraint('shopping_items_state_check').execute();
	await db.schema.alterTable('shopping_items').dropConstraint('shopping_items_category_check').execute();
	await db.schema.alterTable('shopping_items').dropConstraint('shopping_items_unit_check').execute();
}
