import { sql, type Kysely } from 'kysely'

/**
 * An item linked to an ingredient copies its name, unit, category and
 * state, so it outlives the ingredient once deleted. The last batch
 * quantity of an ingredient is what the list suggests to buy again.
 */
export async function up(db: Kysely<unknown>) {
  await db.schema
    .createTable('shopping_items')
    .addColumn('id', 'text', (column) => column.primaryKey())
    .addColumn('user_id', 'text', (column) =>
      column.notNull().references('users.id').onDelete('cascade')
    )
    .addColumn('ingredient_id', 'text', (column) =>
      column.references('ingredients.id').onDelete('set null')
    )
    .addColumn('name', 'text', (column) => column.notNull())
    .addColumn('quantity', 'double precision', (column) => column.notNull())
    .addColumn('unit', 'text', (column) => column.notNull())
    .addColumn('category', 'text', (column) => column.notNull())
    .addColumn('state', 'text', (column) => column.notNull())
    .addColumn('in_basket', 'boolean', (column) => column.notNull().defaultTo(false))
    .addColumn('created_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
    .addCheckConstraint('shopping_items_quantity_check', sql`quantity > 0`)
    .addUniqueConstraint('shopping_items_ingredient_id_unique', ['ingredient_id'])
    .execute()

  await db.schema
    .createIndex('shopping_items_user_id_index')
    .on('shopping_items')
    .column('user_id')
    .execute()

  await db.schema
    .alterTable('ingredients')
    .addColumn('last_batch_quantity', 'double precision')
    .execute()
}

export async function down(db: Kysely<unknown>) {
  await db.schema.alterTable('ingredients').dropColumn('last_batch_quantity').execute()
  await db.schema.dropTable('shopping_items').execute()
}
