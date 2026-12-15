import { BaseCommand, flags } from '@adonisjs/core/ace'
import ace from '@adonisjs/core/services/ace'
import { db } from '#shared/services/db'
import type { CommandOptions } from '@adonisjs/core/types/ace'

export default class MigrateFresh extends BaseCommand {
  static commandName = 'migrate:fresh'
  static description = 'Drop all public tables and rerun migrations'
  static options: CommandOptions = { startApp: true }

  @flags.boolean({ description: 'Allow the command to run in production' })
  declare force: boolean

  async run() {
    if (this.app.inProduction && !this.force) {
      this.logger.error('The migrate:fresh command is disabled in production without --force')
      this.exitCode = 1
      return
    }

    const tables = await db.introspection.getTables({ withInternalKyselyTables: true })

    for (const table of tables.filter(({ schema, isView }) => schema === 'public' && !isView)) {
      await db.schema.dropTable(table.name).ifExists().cascade().execute()
      this.logger.info(`${table.name}: dropped`)
    }

    const migrate = await ace.exec('migrate', [])

    if (migrate.exitCode) {
      this.error = migrate.error
      this.exitCode = migrate.exitCode
    }
  }
}
