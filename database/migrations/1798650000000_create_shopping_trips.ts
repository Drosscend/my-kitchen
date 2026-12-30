import { sql, type Kysely } from 'kysely';

/**
 * What was bought stays, with what it cost when somebody says so. Money is counted in cents, in the currency of the
 * household.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema
		.createTable('shopping_trips')
		.addColumn('id', 'text', (column) => column.primaryKey())
		.addColumn('household_id', 'text', (column) => column.notNull().references('households.id').onDelete('cascade'))
		.addColumn('bought_on', 'date', (column) => column.notNull())
		.addColumn('shop', 'text')
		.addColumn('total', 'integer')
		.addColumn('non_food_total', 'integer')
		.addColumn('created_at', 'timestamptz', (column) => column.notNull())
		.addCheckConstraint('shopping_trips_total_check', sql`total > 0 and non_food_total between 0 and total`)
		.execute();

	await db.schema
		.createIndex('shopping_trips_household_id_bought_on_index')
		.on('shopping_trips')
		.columns(['household_id', 'bought_on'])
		.execute();

	await db.schema
		.createTable('shopping_trip_items')
		.addColumn('id', 'bigint', (column) => column.primaryKey().generatedAlwaysAsIdentity())
		.addColumn('trip_id', 'text', (column) => column.notNull().references('shopping_trips.id').onDelete('cascade'))
		.addColumn('ingredient_id', 'text', (column) => column.references('ingredients.id').onDelete('set null'))
		.addColumn('name', 'text', (column) => column.notNull())
		.addColumn('category', 'text', (column) => column.notNull())
		.addColumn('is_stored', 'boolean', (column) => column.notNull())
		.addColumn('quantity', 'double precision')
		.addColumn('unit', 'text')
		.addColumn('container', 'text')
		.addColumn('size', 'double precision')
		.execute();

	await db.schema
		.createIndex('shopping_trip_items_trip_id_index')
		.on('shopping_trip_items')
		.column('trip_id')
		.execute();

	await db.schema
		.createIndex('shopping_trip_items_ingredient_id_index')
		.on('shopping_trip_items')
		.column('ingredient_id')
		.execute();

	await db.schema
		.createTable('spending_settings')
		.addColumn('household_id', 'text', (column) => column.primaryKey().references('households.id').onDelete('cascade'))
		.addColumn('is_tracked', 'boolean', (column) => column.notNull())
		.addColumn('currency', 'text', (column) => column.notNull())
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.dropTable('spending_settings').execute();
	await db.schema.dropTable('shopping_trip_items').execute();
	await db.schema.dropTable('shopping_trips').execute();
}
