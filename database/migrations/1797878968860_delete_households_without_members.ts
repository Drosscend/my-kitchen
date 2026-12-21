import { sql, type Kysely } from 'kysely';

/**
 * Two last members who left at the same time could leave a household nobody
 * opens any more. It goes with all it owns, through the cascading keys.
 */
export async function up(db: Kysely<unknown>) {
	await sql`
    delete from households
    where not exists (select from household_members where household_members.household_id = households.id)
  `.execute(db);
}

/**
 * The deleted households are gone for good: they had no one left.
 */
export async function down() {}
