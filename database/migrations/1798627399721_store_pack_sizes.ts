import { sql, type Kysely } from 'kysely';

const CONTAINERS = sql`('jar', 'packet', 'box', 'bottle', 'carton')`;

/**
 * A quantity is stored in grams, in millilitres or in pieces. What it comes in, two jars of 420 g, belongs to each
 * batch: the packets and boxes counted so far become pieces in a container of unknown size.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema.alterTable('ingredients').dropConstraint('ingredients_unit_check').execute();
	await db.schema.alterTable('shopping_items').dropConstraint('shopping_items_unit_check').execute();

	await db.schema
		.alterTable('ingredients')
		.addColumn('last_batch_container', 'text')
		.addColumn('last_batch_size', 'double precision')
		.addColumn('last_batch_size_unit', 'text')
		.execute();

	await db.schema
		.alterTable('ingredient_batches')
		.addColumn('container', 'text')
		.addColumn('size', 'double precision')
		.addColumn('size_unit', 'text')
		.execute();

	await db.schema
		.alterTable('shopping_items')
		.addColumn('container', 'text')
		.addColumn('size', 'double precision')
		.execute();

	// The unit of a linked item was read from its ingredient: its own copy may be out of date.
	await sql`
    update shopping_items set unit = ingredients.unit
    from ingredients where ingredients.id = shopping_items.ingredient_id
  `.execute(db);

	await sql`
    update ingredient_batches set
      quantity = case when ingredients.unit in ('kg', 'L')
        then round((ingredient_batches.quantity * 1000)::numeric, 6)::double precision
        else ingredient_batches.quantity end,
      container = case when ingredients.unit in ('packet', 'box') then ingredients.unit end
    from ingredients where ingredients.id = ingredient_batches.ingredient_id
  `.execute(db);

	await sql`
    update ingredients set
      low_stock_threshold = round((low_stock_threshold * 1000)::numeric, 6)::double precision,
      last_batch_quantity = round((last_batch_quantity * 1000)::numeric, 6)::double precision,
      unit = case unit when 'kg' then 'g' else 'mL' end
    where unit in ('kg', 'L')
  `.execute(db);

	await sql`
    update ingredients set
      last_batch_container = case when unit in ('packet', 'box') then unit end,
      unit = 'piece'
    where unit in ('unit', 'packet', 'box')
  `.execute(db);

	await sql`
    update shopping_items set
      quantity = round((quantity * 1000)::numeric, 6)::double precision,
      unit = case unit when 'kg' then 'g' else 'mL' end
    where unit in ('kg', 'L')
  `.execute(db);

	await sql`
    update shopping_items set
      container = case when unit in ('packet', 'box') then unit end,
      unit = 'piece'
    where unit in ('unit', 'packet', 'box')
  `.execute(db);

	await db.schema
		.alterTable('ingredients')
		.addCheckConstraint('ingredients_unit_check', sql`unit in ('g', 'mL', 'piece')`)
		.execute();
	await db.schema
		.alterTable('ingredients')
		.addCheckConstraint('ingredients_last_batch_container_check', sql`last_batch_container in ${CONTAINERS}`)
		.execute();
	await db.schema
		.alterTable('ingredients')
		.addCheckConstraint(
			'ingredients_last_batch_size_check',
			sql`(last_batch_size is null and last_batch_size_unit is null) or (last_batch_size > 0 and last_batch_size_unit in ('g', 'mL') and last_batch_size_unit is not null and last_batch_container is not null)`,
		)
		.execute();
	await db.schema
		.alterTable('ingredient_batches')
		.addCheckConstraint('ingredient_batches_container_check', sql`container in ${CONTAINERS}`)
		.execute();
	await db.schema
		.alterTable('ingredient_batches')
		.addCheckConstraint(
			'ingredient_batches_size_check',
			sql`(size is null and size_unit is null) or (size > 0 and size_unit in ('g', 'mL') and size_unit is not null and container is not null)`,
		)
		.execute();
	await db.schema
		.alterTable('shopping_items')
		.addCheckConstraint('shopping_items_unit_check', sql`unit in ('g', 'mL', 'piece')`)
		.execute();
	await db.schema
		.alterTable('shopping_items')
		.addCheckConstraint('shopping_items_container_check', sql`container in ${CONTAINERS}`)
		.execute();
	await db.schema
		.alterTable('shopping_items')
		.addCheckConstraint(
			'shopping_items_size_check',
			sql`(size is null and (container is null or unit = 'piece')) or (size > 0 and unit <> 'piece' and container is not null)`,
		)
		.execute();
}

/**
 * Grams stay grams, and a container the former units do not know becomes a piece.
 */
export async function down(db: Kysely<unknown>) {
	await db.schema.alterTable('shopping_items').dropConstraint('shopping_items_unit_check').execute();
	await db.schema.alterTable('ingredients').dropConstraint('ingredients_unit_check').execute();

	await sql`
    update ingredients set unit = last_batch_container
    where unit = 'piece' and last_batch_container in ('packet', 'box')
  `.execute(db);
	await sql`
    update shopping_items set unit = container where unit = 'piece' and container in ('packet', 'box')
  `.execute(db);

	await db.schema.alterTable('shopping_items').dropColumn('container').dropColumn('size').execute();
	await db.schema
		.alterTable('ingredient_batches')
		.dropColumn('container')
		.dropColumn('size')
		.dropColumn('size_unit')
		.execute();
	await db.schema
		.alterTable('ingredients')
		.dropColumn('last_batch_container')
		.dropColumn('last_batch_size')
		.dropColumn('last_batch_size_unit')
		.execute();

	await db.schema
		.alterTable('ingredients')
		.addCheckConstraint('ingredients_unit_check', sql`unit in ('g', 'kg', 'mL', 'L', 'unit', 'piece', 'packet', 'box')`)
		.execute();
	await db.schema
		.alterTable('shopping_items')
		.addCheckConstraint(
			'shopping_items_unit_check',
			sql`unit in ('g', 'kg', 'mL', 'L', 'unit', 'piece', 'packet', 'box')`,
		)
		.execute();
}
