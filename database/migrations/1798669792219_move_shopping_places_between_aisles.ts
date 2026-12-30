import { sql, type Kysely } from 'kysely';

/**
 * A product may stand in another aisle than the one of its category and state, and is known by its spelling: "Pâté" and
 * "Pâtes" no longer share a place.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema.alterTable('shopping_places').renameColumn('product_key', 'name').execute();
	await db.schema.alterTable('shopping_places').addColumn('usual_aisle', 'text').execute();
	await sql`update shopping_places set usual_aisle = aisle`.execute(db);

	await db.schema
		.alterTable('shopping_places')
		.alterColumn('usual_aisle', (column) => column.setNotNull())
		.execute();

	await db.schema.alterTable('shopping_places').dropConstraint('shopping_places_pkey').execute();

	await db.schema
		.alterTable('shopping_places')
		.addPrimaryKeyConstraint('shopping_places_pkey', ['household_id', 'usual_aisle', 'name'])
		.execute();

	await db.schema
		.alterTable('shopping_places')
		.addCheckConstraint(
			'shopping_places_usual_aisle_check',
			sql`usual_aisle in ('produce', 'chilled', 'grocery', 'frozen', 'other')`,
		)
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.alterTable('shopping_places').dropConstraint('shopping_places_pkey').execute();
	await db.schema.alterTable('shopping_places').dropConstraint('shopping_places_usual_aisle_check').execute();
	await sql`update shopping_places set aisle = usual_aisle`.execute(db);
	await db.schema.alterTable('shopping_places').dropColumn('usual_aisle').execute();
	await db.schema.alterTable('shopping_places').renameColumn('name', 'product_key').execute();

	await db.schema
		.alterTable('shopping_places')
		.addPrimaryKeyConstraint('shopping_places_pkey', ['household_id', 'aisle', 'product_key'])
		.execute();
}
