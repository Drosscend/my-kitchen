import { BaseCommand } from '@adonisjs/core/ace';
import { migrator } from '#shared/services/migrator';
import type { CommandOptions } from '@adonisjs/core/types/ace';

export default class MigrateRollback extends BaseCommand {
	static commandName = 'migrate:rollback';
	static description = 'Rollback the latest Kysely migration';
	static options: CommandOptions = { startApp: true };

	async run() {
		if (this.app.inProduction) {
			this.logger.error('The migrate:rollback command is disabled in production');
			this.exitCode = 1;

			return;
		}

		const { error, results } = await migrator.migrateDown();

		for (const result of results ?? []) {
			this.logger.info(`${result.migrationName}: ${result.status}`);
		}

		if (error) {
			this.error = error;
			this.exitCode = 1;
		}
	}
}
