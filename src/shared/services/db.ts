import app from '@adonisjs/core/services/app';
import logger from '@adonisjs/core/services/logger';
import { Kysely } from 'kysely';
import { PostgresJSDialect } from 'kysely-postgres-js';
import postgres from 'postgres';
import env from '#start/env';
import type { DB } from '#types/db';

/**
 * A `date` column is a calendar day, read as `2026-12-15`: a Date would
 * place it at midnight in some time zone.
 */
const postgresClient = postgres(env.get('DATABASE_URL').release(), {
	max: 20,
	types: { calendarDay: { from: [1082], parse: (value: string) => value } },
	// A request waiting too long for a lock fails instead of hanging, and PostgreSQL ends a transaction left open
	// instead of holding its locks. Console commands, such as the migrations, stay unbounded.
	...(app.getEnvironment() === 'web' && {
		connection: { lock_timeout: 20_000, idle_in_transaction_session_timeout: 5 * 60_000 },
	}),
});

export const db = new Kysely<DB>({
	dialect: new PostgresJSDialect({ postgres: postgresClient }),
	log(event) {
		if (app.inProduction || event.level !== 'query') {
			return;
		}

		logger.debug({ duration: event.queryDurationMillis, sql: event.query.sql }, 'database query');
	},
});

app.terminating(() => db.destroy());
