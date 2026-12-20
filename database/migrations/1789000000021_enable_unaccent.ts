import { sql, type Kysely } from 'kysely';

/**
 * The assistants search ingredients by name in Postgres: "oeuf" finds "Œufs".
 */
export async function up(db: Kysely<unknown>) {
	await sql`create extension if not exists unaccent`.execute(db);
}

export async function down(db: Kysely<unknown>) {
	await sql`drop extension unaccent`.execute(db);
}
