import type { Kysely } from 'kysely'

/**
 * A recipe started on one device is pushed to the other devices of the
 * account, on by default like the other push alerts.
 */
export async function up(db: Kysely<unknown>) {
  await db.schema
    .alterTable('notification_settings')
    .addColumn('cooking_push', 'boolean', (column) => column.notNull().defaultTo(true))
    .execute()
}

export async function down(db: Kysely<unknown>) {
  await db.schema.alterTable('notification_settings').dropColumn('cooking_push').execute()
}
