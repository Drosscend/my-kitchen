import { sql, type Kysely } from 'kysely';

export async function up(db: Kysely<unknown>) {
	await db.schema.alterTable('shopping_trips').addColumn('town', 'text').execute();

	await db.schema
		.alterTable('shopping_trips')
		.addCheckConstraint('shopping_trips_town_check', sql`town is null or shop is not null`)
		.execute();

	await db.schema.alterTable('shopping_trip_items').addColumn('text', 'text').execute();

	await sql`
		update receipt_readings
		set content = jsonb_set(
			content,
			'{shop}',
			case jsonb_typeof(content -> 'shop')
				when 'string' then jsonb_build_object('name', content -> 'shop', 'town', null)
				else 'null'
			end
		)
		where content is not null
	`.execute(db);
}

export async function down(db: Kysely<unknown>) {
	await sql`
		update receipt_readings
		set content = jsonb_set(content, '{shop}', coalesce(content #> '{shop,name}', 'null'))
		where content is not null
	`.execute(db);

	await db.schema.alterTable('shopping_trip_items').dropColumn('text').execute();
	await db.schema.alterTable('shopping_trips').dropColumn('town').execute();
}
