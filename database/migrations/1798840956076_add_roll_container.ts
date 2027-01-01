import { sql, type Kysely, type RawBuilder } from 'kysely';

async function allowContainers(db: Kysely<unknown>, containers: RawBuilder<unknown>) {
	await db.schema
		.alterTable('ingredients')
		.addCheckConstraint('ingredients_last_batch_container_check', sql`last_batch_container in ${containers}`)
		.execute();
	await db.schema
		.alterTable('ingredient_batches')
		.addCheckConstraint('ingredient_batches_container_check', sql`container in ${containers}`)
		.execute();
	await db.schema
		.alterTable('shopping_items')
		.addCheckConstraint('shopping_items_container_check', sql`container in ${containers}`)
		.execute();
	await db.schema
		.alterTable('shopping_items')
		.addCheckConstraint(
			'shopping_items_taken_values_check',
			sql`taken_quantity > 0 and taken_unit in ('g', 'mL', 'piece') and (taken_container is null or taken_container in ${containers})`,
		)
		.execute();
}

async function dropContainerChecks(db: Kysely<unknown>) {
	await db.schema.alterTable('ingredients').dropConstraint('ingredients_last_batch_container_check').execute();
	await db.schema.alterTable('ingredient_batches').dropConstraint('ingredient_batches_container_check').execute();
	await db.schema.alterTable('shopping_items').dropConstraint('shopping_items_container_check').execute();
	await db.schema.alterTable('shopping_items').dropConstraint('shopping_items_taken_values_check').execute();
}

export async function up(db: Kysely<unknown>) {
	await dropContainerChecks(db);
	await allowContainers(db, sql`('jar', 'packet', 'box', 'bottle', 'carton', 'roll')`);
}

/**
 * A roll becomes a packet, which is what it was filed as before.
 */
export async function down(db: Kysely<unknown>) {
	await dropContainerChecks(db);

	await sql`update ingredients set last_batch_container = 'packet' where last_batch_container = 'roll'`.execute(db);
	await sql`update ingredient_batches set container = 'packet' where container = 'roll'`.execute(db);
	await sql`update shopping_items set container = 'packet' where container = 'roll'`.execute(db);
	await sql`update shopping_items set taken_container = 'packet' where taken_container = 'roll'`.execute(db);
	await sql`update shopping_items set needed_container = 'packet' where needed_container = 'roll'`.execute(db);
	await sql`update shopping_trip_items set container = 'packet' where container = 'roll'`.execute(db);
	await sql`
		update receipt_readings
		set content = replace(content::text, '"container": "roll"', '"container": "packet"')::jsonb
		where content::text like '%"container": "roll"%'
	`.execute(db);

	await allowContainers(db, sql`('jar', 'packet', 'box', 'bottle', 'carton')`);
}
