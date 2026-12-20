import { sql, type Kysely } from 'kysely'

const MAX_NAME_LENGTH = 100

/**
 * A copy of `guessFirstName` as it stood when this migration was written:
 * a migration keeps its behaviour whatever the domain becomes.
 */
function guessFirstName(email: string) {
  const local = email.split('@')[0].split('+')[0]
  const words = local.split(/[^\p{L}]+/u).filter(Boolean)
  const word = words.find((candidate) => candidate.length > 1) ?? words[0]

  if (!word) {
    return local.slice(0, MAX_NAME_LENGTH)
  }

  return (
    word.charAt(0).toLocaleUpperCase('fr') + word.slice(1, MAX_NAME_LENGTH).toLocaleLowerCase('fr')
  )
}

/**
 * Every account gets a first name, read from its address where it gave
 * none, and the household it opened under "Mon foyer" takes it.
 */
export async function up(db: Kysely<unknown>) {
  const { rows: users } = await sql<{
    id: string
    email: string
  }>`select id, email from users where coalesce(trim(name), '') = ''`.execute(db)

  for (const user of users) {
    const name = guessFirstName(user.email)
    await sql`update users set name = ${name} where id = ${user.id}`.execute(db)
    await sql`
      update households set name = ${`Foyer de ${name}`}
      where creator_id = ${user.id} and name = 'Mon foyer'
    `.execute(db)
  }

  await db.schema
    .alterTable('users')
    .alterColumn('name', (column) => column.setNotNull())
    .execute()
}

/**
 * The guessed names stay: nothing tells them from typed ones.
 */
export async function down(db: Kysely<unknown>) {
  await db.schema
    .alterTable('users')
    .alterColumn('name', (column) => column.dropNotNull())
    .execute()
}
