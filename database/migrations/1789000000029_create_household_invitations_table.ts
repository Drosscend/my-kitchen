import { sql, type Kysely } from 'kysely'

/**
 * An invitation opens a household to whoever holds its link for seven
 * days. One sent by mail also waits on the account page of its address,
 * and ends once that address joins or declines. Only the hash of the
 * link is kept.
 */
export async function up(db: Kysely<unknown>) {
  await db.schema
    .createTable('household_invitations')
    .addColumn('id', 'text', (column) => column.primaryKey())
    .addColumn('household_id', 'text', (column) =>
      column.notNull().references('households.id').onDelete('cascade')
    )
    .addColumn('invited_by_id', 'text', (column) =>
      column.notNull().references('users.id').onDelete('cascade')
    )
    .addColumn('email', 'text')
    .addColumn('token_hash', 'text', (column) => column.notNull().unique())
    .addColumn('expires_at', 'timestamptz', (column) => column.notNull())
    .addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .execute()

  await db.schema
    .createIndex('household_invitations_household_id_email_index')
    .on('household_invitations')
    .columns(['household_id', 'email'])
    .unique()
    .where(sql.ref('email'), 'is not', null)
    .execute()

  await db.schema
    .createIndex('household_invitations_email_index')
    .on('household_invitations')
    .column('email')
    .execute()
}

export async function down(db: Kysely<unknown>) {
  await db.schema.dropTable('household_invitations').execute()
}
