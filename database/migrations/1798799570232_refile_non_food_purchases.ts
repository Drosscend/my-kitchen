import { sql, type Kysely } from 'kysely';

/**
 * A receipt files what is no food with the household products: the purchases stored before that follow, even those whose
 * name the dictionary does not know.
 */
export async function up(db: Kysely<unknown>) {
	await sql`
		update shopping_trip_items set category = 'household' where category = 'other' and not is_food
	`.execute(db);
}

/**
 * Nothing tells these purchases from those filed there since, and the migration of the category takes them all back.
 */
export async function down() {}
