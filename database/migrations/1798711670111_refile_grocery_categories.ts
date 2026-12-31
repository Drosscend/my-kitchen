import { sql, type Kysely } from 'kysely';

const CONSTRAINED_TABLES = ['ingredients', 'shopping_items', 'shopping_places'];

async function allowCategories(db: Kysely<unknown>, categories: string[], change: () => Promise<void>) {
	for (const table of CONSTRAINED_TABLES) {
		await db.schema.alterTable(table).dropConstraint(`${table}_category_check`).execute();
	}

	await change();

	for (const table of CONSTRAINED_TABLES) {
		await db.schema
			.alterTable(table)
			.addCheckConstraint(
				`${table}_category_check`,
				sql`category in (${sql.join(categories.map((category) => sql.lit(category)))})`,
			)
			.execute();
	}
}

async function rename(db: Kysely<unknown>, from: string, to: string) {
	for (const table of [...CONSTRAINED_TABLES, 'shopping_trip_items']) {
		await sql`update ${sql.table(table)} set category = ${to} where category = ${from}`.execute(db);
	}

	await sql`
		update expiry_warnings set category = ${to}
		where category = ${from} and not exists (
			select from expiry_warnings kept
			where kept.household_id = expiry_warnings.household_id and kept.category = ${to}
		)
	`.execute(db);
	await sql`delete from expiry_warnings where category = ${from}`.execute(db);

	await sql`
		update receipt_readings
		set content = replace(content::text, ${`"category": "${from}"`}, ${`"category": "${to}"`})::jsonb
		where content is not null
	`.execute(db);
}

/**
 * Spices join the condiments, and snacks get a category of their own. What a household filed stays where it is.
 */
export async function up(db: Kysely<unknown>) {
	await allowCategories(
		db,
		[
			'vegetables',
			'fruits',
			'meat',
			'fish',
			'dairy',
			'bakery',
			'meals',
			'starches',
			'canned',
			'condiments',
			'sweets',
			'snacks',
			'drinks',
			'other',
		],
		() => rename(db, 'spices', 'condiments'),
	);
}

export async function down(db: Kysely<unknown>) {
	await allowCategories(
		db,
		[
			'vegetables',
			'fruits',
			'meat',
			'fish',
			'dairy',
			'bakery',
			'meals',
			'starches',
			'canned',
			'condiments',
			'spices',
			'sweets',
			'drinks',
			'other',
		],
		() => rename(db, 'snacks', 'sweets'),
	);
}
