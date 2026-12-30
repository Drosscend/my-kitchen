import type { Kysely } from 'kysely';

/**
 * A receipt read by the model waits for a member to check it. Its photo is never kept; once stored, only the row stays,
 * to count the readings of the month of whoever sent it. A trip tells food from the rest, stored or not: an old receipt changes no stock.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema.alterTable('shopping_trip_items').renameColumn('is_stored', 'is_food').execute();
	await db.schema.alterTable('shopping_trip_items').addColumn('price', 'integer').execute();

	await db.schema
		.createTable('receipt_readings')
		.addColumn('id', 'text', (column) => column.primaryKey())
		.addColumn('household_id', 'text', (column) => column.notNull().references('households.id').onDelete('cascade'))
		.addColumn('user_id', 'text', (column) => column.references('users.id').onDelete('set null'))
		.addColumn('content', 'jsonb')
		.addColumn('created_at', 'timestamptz', (column) => column.notNull())
		.execute();

	await db.schema
		.createIndex('receipt_readings_household_id_created_at_index')
		.on('receipt_readings')
		.columns(['household_id', 'created_at'])
		.execute();

	await db.schema
		.createIndex('receipt_readings_user_id_created_at_index')
		.on('receipt_readings')
		.columns(['user_id', 'created_at'])
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.dropTable('receipt_readings').execute();
	await db.schema.alterTable('shopping_trip_items').dropColumn('price').execute();
	await db.schema.alterTable('shopping_trip_items').renameColumn('is_food', 'is_stored').execute();
}
