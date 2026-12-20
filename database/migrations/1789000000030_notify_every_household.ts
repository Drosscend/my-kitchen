import { sql, type Kysely } from 'kysely'

/**
 * The morning digest covers every household of its recipient but those
 * they muted, so the members of a household each remember which of its
 * batches they were told about. Leaving a household forgets its mute.
 */
export async function up(db: Kysely<unknown>) {
  await db.schema.alterTable('expiry_notices').dropConstraint('expiry_notices_pkey').execute()
  await db.schema.dropIndex('expiry_notices_user_id_index').execute()
  await db.schema
    .alterTable('expiry_notices')
    .addPrimaryKeyConstraint('expiry_notices_pkey', ['user_id', 'batch_id'])
    .execute()

  await db.schema
    .createTable('muted_households')
    .addColumn('user_id', 'text', (column) => column.notNull())
    .addColumn('household_id', 'text', (column) => column.notNull())
    .addPrimaryKeyConstraint('muted_households_pkey', ['user_id', 'household_id'])
    .addForeignKeyConstraint(
      'muted_households_membership_fkey',
      ['household_id', 'user_id'],
      'household_members',
      ['household_id', 'user_id'],
      (constraint) => constraint.onDelete('cascade')
    )
    .execute()
}

export async function down(db: Kysely<unknown>) {
  await db.schema.dropTable('muted_households').execute()

  await sql`
    delete from expiry_notices
    where ctid not in (select distinct on (batch_id) ctid from expiry_notices order by batch_id, notified_at desc)
  `.execute(db)
  await db.schema.alterTable('expiry_notices').dropConstraint('expiry_notices_pkey').execute()
  await db.schema
    .alterTable('expiry_notices')
    .addPrimaryKeyConstraint('expiry_notices_pkey', ['batch_id'])
    .execute()
  await db.schema
    .createIndex('expiry_notices_user_id_index')
    .on('expiry_notices')
    .column('user_id')
    .execute()
}
