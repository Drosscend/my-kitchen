import { sql, type Kysely } from 'kysely'

/**
 * A cooking session belongs to the household of its recipe and remembers
 * who started it. The demo has neither. Deleting the account of whoever
 * started a session leaves it to the household until it expires.
 */
export async function up(db: Kysely<unknown>) {
  await db.schema
    .alterTable('cooking_sessions')
    .addColumn('household_id', 'text', (column) =>
      column.references('households.id').onDelete('cascade')
    )
    .addColumn('started_by_id', 'text', (column) =>
      column.references('users.id').onDelete('set null')
    )
    .execute()

  await sql`
    update cooking_sessions
    set household_id = households.id, started_by_id = cooking_sessions.user_id
    from households
    where households.creator_id = cooking_sessions.user_id
  `.execute(db)

  await db.schema.alterTable('cooking_sessions').dropColumn('user_id').execute()
  await db.schema
    .createIndex('cooking_sessions_household_id_index')
    .on('cooking_sessions')
    .column('household_id')
    .execute()
}

export async function down(db: Kysely<unknown>) {
  await db.schema
    .alterTable('cooking_sessions')
    .addColumn('user_id', 'text', (column) => column.references('users.id').onDelete('cascade'))
    .execute()

  await sql`update cooking_sessions set user_id = started_by_id`.execute(db)

  await db.schema.dropIndex('cooking_sessions_household_id_index').execute()
  await db.schema
    .alterTable('cooking_sessions')
    .dropColumn('household_id')
    .dropColumn('started_by_id')
    .execute()
  await db.schema
    .createIndex('cooking_sessions_user_id_index')
    .on('cooking_sessions')
    .column('user_id')
    .execute()
}
