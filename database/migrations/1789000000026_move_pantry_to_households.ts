import { sql, type Kysely } from 'kysely'

const TABLES = ['ingredients', 'shopping_items', 'expiry_warnings'] as const

/**
 * The pantry, the shopping list and the expiry warnings move to the
 * household their owner opened at sign-up. The expiry notices stay with
 * each person: every member is told once about a batch.
 */
export async function up(db: Kysely<unknown>) {
  for (const table of TABLES) {
    await db.schema
      .alterTable(table)
      .addColumn('household_id', 'text', (column) =>
        column.references('households.id').onDelete('cascade')
      )
      .execute()
    await sql`
      update ${sql.table(table)}
      set household_id = households.id
      from households
      where households.creator_id = ${sql.ref(`${table}.user_id`)}
    `.execute(db)
    await db.schema
      .alterTable(table)
      .alterColumn('household_id', (column) => column.setNotNull())
      .execute()
  }

  await db.schema.alterTable('expiry_warnings').dropConstraint('expiry_warnings_pkey').execute()

  for (const table of TABLES) {
    await db.schema.alterTable(table).dropColumn('user_id').execute()
  }

  await db.schema
    .alterTable('expiry_warnings')
    .addPrimaryKeyConstraint('expiry_warnings_pkey', ['household_id', 'category'])
    .execute()
  await db.schema
    .createIndex('ingredients_household_id_index')
    .on('ingredients')
    .column('household_id')
    .execute()
  await db.schema
    .createIndex('shopping_items_household_id_index')
    .on('shopping_items')
    .column('household_id')
    .execute()
}

/**
 * Hands everything back to the creator of its household. What a household
 * without a creator holds has no owner left and is dropped.
 */
export async function down(db: Kysely<unknown>) {
  for (const table of TABLES) {
    await db.schema
      .alterTable(table)
      .addColumn('user_id', 'text', (column) => column.references('users.id').onDelete('cascade'))
      .execute()
    await sql`
      update ${sql.table(table)}
      set user_id = households.creator_id
      from households
      where households.id = ${sql.ref(`${table}.household_id`)}
    `.execute(db)
    await sql`delete from ${sql.table(table)} where user_id is null`.execute(db)
    await db.schema
      .alterTable(table)
      .alterColumn('user_id', (column) => column.setNotNull())
      .execute()
  }

  await db.schema.alterTable('expiry_warnings').dropConstraint('expiry_warnings_pkey').execute()
  await db.schema.dropIndex('ingredients_household_id_index').execute()
  await db.schema.dropIndex('shopping_items_household_id_index').execute()

  for (const table of TABLES) {
    await db.schema.alterTable(table).dropColumn('household_id').execute()
  }

  await db.schema
    .alterTable('expiry_warnings')
    .addPrimaryKeyConstraint('expiry_warnings_pkey', ['user_id', 'category'])
    .execute()
  await db.schema
    .createIndex('ingredients_user_id_index')
    .on('ingredients')
    .column('user_id')
    .execute()
  await db.schema
    .createIndex('shopping_items_user_id_index')
    .on('shopping_items')
    .column('user_id')
    .execute()
}
