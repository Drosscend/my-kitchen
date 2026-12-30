import type { Kysely } from 'kysely';

/**
 * A recipe keeps its own words, and remembers which product of the pantry each ingredient stands for. A cooking session
 * remembers that its ingredients left the pantry, so two devices do not take them out twice.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema
		.alterTable('recipe_ingredients')
		.addColumn('ingredient_id', 'text', (column) => column.references('ingredients.id').onDelete('set null'))
		.execute();

	await db.schema
		.createIndex('recipe_ingredients_ingredient_id_index')
		.on('recipe_ingredients')
		.column('ingredient_id')
		.execute();

	await db.schema.alterTable('cooking_sessions').addColumn('taken_out_at', 'timestamptz').execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.alterTable('cooking_sessions').dropColumn('taken_out_at').execute();
	await db.schema.alterTable('recipe_ingredients').dropColumn('ingredient_id').execute();
}
