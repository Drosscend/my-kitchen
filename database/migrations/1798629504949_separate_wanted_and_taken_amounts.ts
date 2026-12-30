import { sql, type Kysely } from 'kysely';

const CONTAINERS = sql`('jar', 'packet', 'box', 'bottle', 'carton')`;

/**
 * An item says how much is wanted, when somebody said it, and how much was taken once it is in the basket. What was in
 * the basket so far was taken as it was wanted. The last quantity bought served to guess the first one.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema
		.alterTable('shopping_items')
		.addColumn('taken_quantity', 'double precision')
		.addColumn('taken_unit', 'text')
		.addColumn('taken_container', 'text')
		.addColumn('taken_size', 'double precision')
		.execute();

	await sql`
    update shopping_items set
      taken_quantity = quantity, taken_unit = unit, taken_container = container, taken_size = size
    where in_basket
  `.execute(db);

	await db.schema
		.alterTable('shopping_items')
		.dropColumn('in_basket')
		.alterColumn('quantity', (column) => column.dropNotNull())
		.alterColumn('unit', (column) => column.dropNotNull())
		.execute();

	await db.schema
		.alterTable('shopping_items')
		.addCheckConstraint(
			'shopping_items_wanted_check',
			sql`(quantity is null) = (unit is null) and (quantity is not null or (container is null and size is null))`,
		)
		.execute();
	await db.schema
		.alterTable('shopping_items')
		.addCheckConstraint(
			'shopping_items_taken_check',
			sql`(taken_quantity is null) = (taken_unit is null) and (taken_quantity is not null or (taken_container is null and taken_size is null))`,
		)
		.execute();
	await db.schema
		.alterTable('shopping_items')
		.addCheckConstraint(
			'shopping_items_taken_values_check',
			sql`taken_quantity > 0 and taken_unit in ('g', 'mL', 'piece') and (taken_container is null or taken_container in ${CONTAINERS})`,
		)
		.execute();
	await db.schema
		.alterTable('shopping_items')
		.addCheckConstraint(
			'shopping_items_taken_size_check',
			sql`(taken_size is null and (taken_container is null or taken_unit = 'piece')) or (taken_size > 0 and taken_unit <> 'piece' and taken_container is not null)`,
		)
		.execute();

	await db.schema.alterTable('ingredients').dropColumn('last_batch_quantity').execute();
}

/**
 * An item without a quantity gets one piece.
 */
export async function down(db: Kysely<unknown>) {
	await db.schema.alterTable('ingredients').addColumn('last_batch_quantity', 'double precision').execute();

	await db.schema.alterTable('shopping_items').dropConstraint('shopping_items_wanted_check').execute();
	await db.schema.alterTable('shopping_items').dropConstraint('shopping_items_taken_check').execute();
	await db.schema.alterTable('shopping_items').dropConstraint('shopping_items_taken_values_check').execute();
	await db.schema.alterTable('shopping_items').dropConstraint('shopping_items_taken_size_check').execute();

	await db.schema
		.alterTable('shopping_items')
		.addColumn('in_basket', 'boolean', (column) => column.notNull().defaultTo(false))
		.execute();

	await sql`
    update shopping_items set
      in_basket = taken_quantity is not null,
      container = case when quantity is null then taken_container else container end,
      size = case when quantity is null then taken_size else size end,
      unit = coalesce(unit, taken_unit, 'piece'),
      quantity = coalesce(quantity, taken_quantity, 1)
  `.execute(db);

	await db.schema
		.alterTable('shopping_items')
		.dropColumn('taken_quantity')
		.dropColumn('taken_unit')
		.dropColumn('taken_container')
		.dropColumn('taken_size')
		.alterColumn('quantity', (column) => column.setNotNull())
		.alterColumn('unit', (column) => column.setNotNull())
		.execute();
}
