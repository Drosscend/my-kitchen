import { sql, type Kysely } from 'kysely';

const AVATARS = [
	'lemon',
	'apple',
	'pear',
	'strawberry',
	'cherries',
	'banana',
	'orange',
	'watermelon',
	'pineapple',
	'grapes',
	'peach',
	'kiwi',
	'blueberry',
	'coconut',
	'tomato',
	'eggplant',
	'carrot',
	'avocado',
	'onion',
	'mushroom',
	'broccoli',
	'bell-pepper',
	'corn',
	'peas',
	'radish',
	'pumpkin',
	'chili',
	'potato',
	'artichoke',
	'garlic',
	'cucumber',
	'egg',
	'cheese',
	'toast',
	'croissant',
	'butter',
	'milk',
	'honey',
	'onigiri',
	'cookie',
	'donut',
	'sushi',
	'fish',
	'pizza',
	'ice-cream',
	'hazelnut',
	'chocolate',
	'tea',
];

/**
 * The accounts opened so far get one at random, as a new account does.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema.alterTable('users').addColumn('avatar', 'text').execute();

	await sql`update users set avatar = (${sql.val(AVATARS)}::text[])[1 + floor(random() * ${sql.lit(AVATARS.length)})::int]`.execute(
		db,
	);

	await db.schema
		.alterTable('users')
		.alterColumn('avatar', (column) => column.setNotNull())
		.execute();

	await db.schema
		.alterTable('users')
		.addCheckConstraint('users_avatar_check', sql`avatar in (${sql.join(AVATARS.map((avatar) => sql.lit(avatar)))})`)
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.alterTable('users').dropColumn('avatar').execute();
}
