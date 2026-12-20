import { sql, type Kysely } from 'kysely'

/**
 * A recipe moves to the household its author opened at sign-up. Nobody is
 * credited for it any more: every member edits the recipes of the household.
 */
export async function up(db: Kysely<unknown>) {
  await db.schema
    .alterTable('recipes')
    .addColumn('household_id', 'text', (column) =>
      column.references('households.id').onDelete('cascade')
    )
    .execute()

  await sql`
    update recipes
    set household_id = households.id
    from households
    where households.creator_id = recipes.user_id
  `.execute(db)

  await db.schema
    .alterTable('recipes')
    .alterColumn('household_id', (column) => column.setNotNull())
    .execute()
  await db.schema.dropIndex('recipes_user_id_index').execute()
  await db.schema.alterTable('recipes').dropColumn('user_id').execute()
  await db.schema
    .createIndex('recipes_household_id_index')
    .on('recipes')
    .column('household_id')
    .execute()
}

/**
 * Hands each recipe back to the creator of its household. The recipes of
 * a household whose creator is gone have no author left and are dropped.
 */
export async function down(db: Kysely<unknown>) {
  await db.schema
    .alterTable('recipes')
    .addColumn('user_id', 'text', (column) => column.references('users.id').onDelete('cascade'))
    .execute()

  await sql`
    update recipes
    set user_id = households.creator_id
    from households
    where households.id = recipes.household_id
  `.execute(db)
  await sql`delete from recipes where user_id is null`.execute(db)

  await db.schema
    .alterTable('recipes')
    .alterColumn('user_id', (column) => column.setNotNull())
    .execute()
  await db.schema.dropIndex('recipes_household_id_index').execute()
  await db.schema.alterTable('recipes').dropColumn('household_id').execute()
  await db.schema.createIndex('recipes_user_id_index').on('recipes').column('user_id').execute()
}
