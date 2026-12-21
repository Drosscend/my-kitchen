import { BaseCommand } from '@adonisjs/core/ace';
import { migrator } from '#shared/services/migrator';
import type { CommandOptions } from '@adonisjs/core/types/ace';

export default class Migrate extends BaseCommand {
	static commandName = 'migrate';
	static description = 'Execute pending Kysely migrations';
	static options: CommandOptions = { startApp: true };

	async run() {
		const { error, results } = await migrator.migrateToLatest();
		results?.forEach((result) => this.logger.info(`${result.migrationName}: ${result.status}`));

		if (error) {
			this.error = error;
			this.exitCode = 1;
		}
	}
}
