import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import app from '@adonisjs/core/services/app';
import { FileMigrationProvider, Migrator } from 'kysely/migration';
import { db } from '#shared/services/db';

export const migrator = new Migrator({
	db,
	allowUnorderedMigrations: true,
	provider: new FileMigrationProvider({
		fs,
		path,
		migrationFolder: app.migrationsPath(),
		import: (filePath) => import(pathToFileURL(filePath).href),
	}),
});
