import { sql, type Kysely } from 'kysely';

/**
 * The pack of the last purchase did not follow a batch put right or used up: it is now the one of the latest batch.
 */
export async function up(db: Kysely<unknown>) {
	await sql`
		update ingredients
		set last_batch_container = latest.container,
			last_batch_size = latest.size,
			last_batch_size_unit = latest.size_unit
		from (
			select distinct on (ingredient_id) ingredient_id, container, size, size_unit
			from ingredient_batches
			order by ingredient_id, created_at desc, id
		) latest
		where latest.ingredient_id = ingredients.id
	`.execute(db);
}

/**
 * Nothing says what the packs were before, and the code before this one reads these as well.
 */
export async function down() {}
