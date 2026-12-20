import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import app from '@adonisjs/core/services/app'
import { FileMigrationProvider, Migrator } from 'kysely/migration'
import { db } from '#shared/services/db'

export async function migrateTestDatabase() {
  const migrator = new Migrator({
    db,
    provider: new FileMigrationProvider({
      fs,
      path,
      migrationFolder: app.migrationsPath(),
      import: (file) => import(pathToFileURL(file).href),
    }),
  })
  const { error } = await migrator.migrateToLatest()

  if (error) {
    throw error
  }
}

/**
 * Every other table hangs off users or households through cascading
 * foreign keys, except the OAuth clients and sessions and the demo
 * cooking sessions, which belong to no account.
 */
export async function resetDatabase() {
  await db.deleteFrom('oauth_models').execute()
  await db.deleteFrom('cooking_sessions').execute()
  await db.deleteFrom('users').execute()
  await db.deleteFrom('households').execute()
}
