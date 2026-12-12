import { sql, type Kysely } from 'kysely'

/**
 * Bakery, meals, cans, condiments, sweets and drinks join the categories.
 * Ingredients already stored keep theirs.
 */
export async function up(db: Kysely<unknown>) {
  await db.schema.alterTable('ingredients').dropConstraint('ingredients_category_check').execute()
  await db.schema
    .alterTable('ingredients')
    .addCheckConstraint(
      'ingredients_category_check',
      sql`category in ('vegetables', 'fruits', 'meat', 'fish', 'dairy', 'bakery', 'meals', 'starches', 'canned', 'condiments', 'spices', 'sweets', 'drinks', 'other')`
    )
    .execute()
}

export async function down(db: Kysely<unknown>) {
  await sql`update ingredients set category = 'other' where category in ('bakery', 'meals', 'canned', 'condiments', 'sweets', 'drinks')`.execute(
    db
  )
  await db.schema.alterTable('ingredients').dropConstraint('ingredients_category_check').execute()
  await db.schema
    .alterTable('ingredients')
    .addCheckConstraint(
      'ingredients_category_check',
      sql`category in ('vegetables', 'fruits', 'meat', 'fish', 'dairy', 'spices', 'starches', 'other')`
    )
    .execute()
}
