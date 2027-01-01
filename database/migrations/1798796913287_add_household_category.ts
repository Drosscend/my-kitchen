import { sql, type Kysely } from 'kysely';
import { findHouseholdProduct } from '#inventory/domain/product_dictionary';

const CATEGORIES = [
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
];

const AISLES = ['produce', 'chilled', 'grocery', 'frozen', 'other'];

const CONSTRAINED_COLUMNS = [
	{ table: 'ingredients', column: 'category', isAisle: false },
	{ table: 'shopping_items', column: 'category', isAisle: false },
	{ table: 'shopping_places', column: 'category', isAisle: false },
	{ table: 'shopping_places', column: 'aisle', isAisle: true },
	{ table: 'shopping_places', column: 'usual_aisle', isAisle: true },
];

async function dropChecks(db: Kysely<unknown>) {
	for (const { table, column } of CONSTRAINED_COLUMNS) {
		await db.schema.alterTable(table).dropConstraint(`${table}_${column}_check`).execute();
	}
}

async function addChecks(db: Kysely<unknown>, added: string[]) {
	for (const { table, column, isAisle } of CONSTRAINED_COLUMNS) {
		const values = [...(isAisle ? AISLES : CATEGORIES), ...added];

		await db.schema
			.alterTable(table)
			.addCheckConstraint(
				`${table}_${column}_check`,
				sql`${sql.ref(column)} in (${sql.join(values.map((value) => sql.lit(value)))})`,
			)
			.execute();
	}
}

/**
 * Only the names the dictionary knows leave "other": the rest stays where the household has it.
 */
async function householdNames(db: Kysely<unknown>) {
	const { rows } = await sql<{ name: string }>`
		select name from ingredients where category = 'other'
		union select name from shopping_items where category = 'other'
		union select name from shopping_trip_items where category = 'other'
		union select name from shopping_places where category = 'other'
		union select line ->> 'name' from receipt_readings, jsonb_array_elements(content -> 'lines') line
			where line ->> 'category' = 'other'
	`.execute(db);

	return rows.map(({ name }) => name).filter(findHouseholdProduct);
}

/**
 * What cleans and washes leaves "other" for a category and an aisle of its own, always dry. Its dates are kept,
 * and the totals of the trips and their part that is no food stay as they are.
 */
export async function up(db: Kysely<unknown>) {
	const names = await householdNames(db);
	await dropChecks(db);

	await sql`
		update ingredients set category = 'household', state = 'dry' where category = 'other' and name = any(${names})
	`.execute(db);

	await sql`
		update shopping_items set category = 'household', state = 'dry' where category = 'other' and name = any(${names})
	`.execute(db);

	await sql`
		update shopping_trip_items set category = 'household' where category = 'other' and name = any(${names})
	`.execute(db);

	await sql`
		update shopping_places
		set category = 'household', usual_aisle = 'household',
			aisle = case aisle when 'other' then 'household' else aisle end
		where category = 'other' and usual_aisle = 'other' and name = any(${names})
	`.execute(db);

	await sql`
		update receipt_readings
		set content = jsonb_set(content, '{lines}', (
			select jsonb_agg(
				case when line ->> 'category' = 'other' and line ->> 'name' = any(${names})
					then line || '{"category": "household", "state": "dry"}'
					else line
				end
				order by position
			)
			from jsonb_array_elements(content -> 'lines') with ordinality as lines (line, position)
		))
		where jsonb_array_length(content -> 'lines') > 0
	`.execute(db);

	await addChecks(db, ['household']);
}

export async function down(db: Kysely<unknown>) {
	await dropChecks(db);

	for (const table of ['ingredients', 'shopping_items', 'shopping_trip_items']) {
		await sql`update ${sql.table(table)} set category = 'other' where category = 'household'`.execute(db);
	}

	await sql`
		delete from shopping_places
		where usual_aisle = 'household' and exists (
			select from shopping_places kept
			where kept.household_id = shopping_places.household_id
				and kept.usual_aisle = 'other' and kept.name = shopping_places.name
		)
	`.execute(db);

	await sql`
		update shopping_places
		set category = case category when 'household' then 'other' else category end,
			usual_aisle = case usual_aisle when 'household' then 'other' else usual_aisle end,
			aisle = case aisle when 'household' then 'other' else aisle end
		where 'household' in (category, usual_aisle, aisle)
	`.execute(db);

	await sql`
		update receipt_readings
		set content = replace(content::text, '"category": "household"', '"category": "other"')::jsonb
		where content is not null
	`.execute(db);

	await addChecks(db, []);
}
