import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { BaseCommand } from '@adonisjs/core/ace'
import { FileMigrationProvider, Migrator } from 'kysely/migration'
import { db } from '#shared/services/db'
import type { CommandOptions } from '@adonisjs/core/types/ace'

export default class MigrateRollback extends BaseCommand {
  static commandName = 'migrate:rollback'
  static description = 'Rollback the latest Kysely migration'
  static options: CommandOptions = { startApp: true }

  async run() {
    const migrator = new Migrator({
      db,
      provider: new FileMigrationProvider({
        fs,
        path,
        migrationFolder: this.app.migrationsPath(),
        import: (file) => import(pathToFileURL(file).href),
      }),
    })
    const { error, results } = await migrator.migrateDown()
    results?.forEach((result) => this.logger.info(`${result.migrationName}: ${result.status}`))

    if (error) {
      this.error = error
      this.exitCode = 1
    }
  }
}
