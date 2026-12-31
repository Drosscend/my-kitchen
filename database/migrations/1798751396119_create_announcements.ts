import { sql, type Kysely } from 'kysely';

/**
 * An announcement is written by hand, straight in this table: the constraints are its only validation.
 */
export async function up(db: Kysely<unknown>) {
	await db.schema
		.createTable('announcements')
		.addColumn('id', 'text', (column) => column.primaryKey())
		.addColumn('kind', 'text', (column) => column.notNull().check(sql`kind in ('news', 'information')`))
		.addColumn('texts', 'jsonb', (column) => column.notNull())
		.addColumn('path', 'text', (column) => column.check(sql`path ~ '^/([^/]|$)'`))
		.addColumn('is_pushed', 'boolean', (column) => column.notNull().defaultTo(true))
		.addColumn('published_at', 'timestamptz', (column) => column.notNull().defaultTo(sql`now()`))
		.addColumn('pushed_at', 'timestamptz')
		.addCheckConstraint(
			'announcements_languages_check',
			sql`texts ?& array['fr', 'en', 'de', 'es', 'it', 'nl', 'pl', 'pt-BR']`,
		)
		.addCheckConstraint(
			'announcements_texts_check',
			sql`not jsonb_path_exists(texts, '$.* ? (!(@.title like_regex "." && @.summary like_regex "." && @.message like_regex "."))')`,
		)
		.addCheckConstraint(
			'announcements_action_check',
			sql`path is null or not jsonb_path_exists(texts, '$.* ? (!(@.action like_regex "."))')`,
		)
		.execute();

	await db.schema
		.alterTable('notification_settings')
		.addColumn('announcement_push', 'boolean', (column) => column.notNull().defaultTo(true))
		.execute();
}

export async function down(db: Kysely<unknown>) {
	await db.schema.alterTable('notification_settings').dropColumn('announcement_push').execute();
	await db.schema.dropTable('announcements').execute();
}
