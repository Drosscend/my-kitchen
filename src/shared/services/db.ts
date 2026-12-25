import app from '@adonisjs/core/services/app';
import logger from '@adonisjs/core/services/logger';
import { Kysely, PostgresDialect } from 'kysely';
import pg from 'pg';
import env from '#start/env';
import type { DB } from '#types/db';

const environment = app.getEnvironment();

/**
 * A `date` column is a calendar day, read as `2026-12-15`: a Date would place it at midnight in some time zone.
 */
pg.types.setTypeParser(pg.types.builtins.DATE, (day) => day);

const pool = new pg.Pool({
	connectionString: env.get('DATABASE_URL').release(),
	max: 20,
	keepAlive: true,
	// Names the sessions in `pg_stat_activity`: `my-kitchen web`, or the Ace command, such as `my-kitchen migrate`.
	application_name: `my-kitchen ${environment === 'console' ? (process.argv[2] ?? 'console') : environment}`,
	// A request waiting too long for a lock fails instead of hanging, and PostgreSQL ends a transaction left open.
	// Console commands, such as the migrations, stay unbounded.
	...(environment === 'web' && { lock_timeout: 20_000, idle_in_transaction_session_timeout: 5 * 60_000 }),
});

// The pool replaces a connection lost while idle, when PostgreSQL restarts, but Node would stop on an error without a
// listener.
pool.on('error', (error) => {
	logger.error({ err: error }, 'idle PostgreSQL connection lost');
});

// The pool only listens to its idle connections: this one was in use, and its query fails with the error.
pool.on('connect', (client) => {
	client.on('error', (error) => {
		logger.error({ err: error }, 'PostgreSQL connection lost while in use');
	});
});

export const db = new Kysely<DB>({
	dialect: new PostgresDialect({ pool }),
	log(event) {
		if (app.inProduction || event.level !== 'query') {
			return;
		}

		logger.debug({ duration: event.queryDurationMillis, sql: event.query.sql }, 'database query');
	},
});

app.terminating(() => db.destroy());
