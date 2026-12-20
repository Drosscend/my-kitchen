import { createId } from '@paralleldrive/cuid2'
import { sql, type Kysely } from 'kysely'

/**
 * Every existing account gets a household of its own, as a new one does
 * at sign-up. Deleting the account of a creator keeps their household for
 * its other members.
 */
export async function up(db: Kysely<unknown>) {
  await db.schema
    .createTable('households')
    .addColumn('id', 'text', (column) => column.primaryKey())
    .addColumn('name', 'text', (column) => column.notNull())
    .addColumn('creator_id', 'text', (column) => column.references('users.id').onDelete('set null'))
    .addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .execute()

  await db.schema
    .createTable('household_members')
    .addColumn('household_id', 'text', (column) =>
      column.notNull().references('households.id').onDelete('cascade')
    )
    .addColumn('user_id', 'text', (column) =>
      column.notNull().references('users.id').onDelete('cascade')
    )
    .addColumn('joined_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .addPrimaryKeyConstraint('household_members_pkey', ['household_id', 'user_id'])
    .execute()

  await db.schema
    .createIndex('household_members_user_id_index')
    .on('household_members')
    .column('user_id')
    .execute()

  const { rows: users } = await sql<{
    id: string
    name: string | null
  }>`select id, name from users`.execute(db)

  for (const user of users) {
    const householdId = createId()
    await sql`
      insert into households (id, name, creator_id)
      values (${householdId}, ${user.name ? `Foyer de ${user.name}` : 'Mon foyer'}, ${user.id})
    `.execute(db)
    await sql`
      insert into household_members (household_id, user_id) values (${householdId}, ${user.id})
    `.execute(db)
  }
}

export async function down(db: Kysely<unknown>) {
  await db.schema.dropTable('household_members').execute()
  await db.schema.dropTable('households').execute()
}
