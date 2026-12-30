import { sql, type Kysely } from 'kysely';

/**
 * Where a household wants each product of an aisle, known by its name: an item leaves the list with every shop, and one
 * the pantry does not know has nothing else that lasts.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema
		.createTable('shopping_places')
		.addColumn('household_id', 'text', (column) => column.notNull().references('households.id').onDelete('cascade'))
		.addColumn('aisle', 'text', (column) => column.notNull())
		.addColumn('product_key', 'text', (column) => column.notNull())
		.addColumn('category', 'text', (column) => column.notNull())
		.addColumn('position', 'integer', (column) => column.notNull())
		.addPrimaryKeyConstraint('shopping_places_pkey', ['household_id', 'aisle', 'product_key'])
		.addCheckConstraint(
			'shopping_places_aisle_check',
			sql`aisle in ('produce', 'chilled', 'grocery', 'frozen', 'other')`,
		)
		.addCheckConstraint(
			'shopping_places_category_check',
			sql`category in ('vegetables', 'fruits', 'meat', 'fish', 'dairy', 'bakery', 'meals', 'starches', 'canned', 'condiments', 'spices', 'sweets', 'drinks', 'other')`,
		)
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.dropTable('shopping_places').execute();
}
