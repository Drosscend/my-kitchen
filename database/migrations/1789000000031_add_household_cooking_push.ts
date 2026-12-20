import type { Kysely } from 'kysely'

/**
 * A recipe a member starts is pushed to the other members of the
 * household who asked for it: off by default, unlike the other alerts.
 */
export async function up(db: Kysely<unknown>) {
  await db.schema
    .alterTable('notification_settings')
    .addColumn('household_cooking_push', 'boolean', (column) => column.notNull().defaultTo(false))
    .execute()
}

export async function down(db: Kysely<unknown>) {
  await db.schema.alterTable('notification_settings').dropColumn('household_cooking_push').execute()
}
