import { defineConfig, drivers } from '@adonisjs/queue';
import { db } from '#shared/services/db';

export default defineConfig({
	default: 'postgres',

	adapters: {
		postgres: drivers.kysely(db, { dialect: 'postgres' }),
	},

	locations: ['./app/*/jobs/**/*.{ts,js}'],
});
