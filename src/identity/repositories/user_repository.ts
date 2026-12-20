import { inject } from '@adonisjs/core'
import { sql, type Selectable } from 'kysely'
import { err, ok, type Result } from '#core/result'
import { EmailAddress } from '#identity/domain/email_address'
import { User } from '#identity/domain/user'
import { UserIdentifier } from '#identity/domain/user_identifier'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { Users } from '#types/db'

interface CreateUserPayload {
  id: UserIdentifier
  name: string | null
  email: EmailAddress
  passwordHash: string | null
  googleId: string | null
  emailVerifiedAt: Date | null
}

export interface EmailAlreadyTakenError {
  type: 'email_already_taken'
}

@inject()
export class UserRepository {
  constructor(private readonly transactions: TransactionManager) {}

  /**
   * A taken address skips the insert instead of failing it, which would
   * abort the transaction of the caller.
   */
  async createUser(payload: CreateUserPayload): Promise<Result<User, EmailAlreadyTakenError>> {
    const record = await this.transactions
      .currentDatabase()
      .insertInto('users')
      .values({
        id: payload.id.toString(),
        name: payload.name,
        email: payload.email.toString(),
        password: payload.passwordHash,
        google_id: payload.googleId,
        email_verified_at: payload.emailVerifiedAt,
      })
      .onConflict((conflict) => conflict.expression(sql`lower(email)`).doNothing())
      .returningAll()
      .executeTakeFirst()

    return record ? ok(this.#toDomain(record)) : err({ type: 'email_already_taken' })
  }

  async findUserByEmail(email: EmailAddress) {
    const record = await this.transactions
      .currentDatabase()
      .selectFrom('users')
      .selectAll()
      .where('email', '=', email.toString())
      .executeTakeFirst()

    return record ? this.#toDomain(record) : null
  }

  async findUserByGoogleId(googleId: string) {
    const record = await this.transactions
      .currentDatabase()
      .selectFrom('users')
      .selectAll()
      .where('google_id', '=', googleId)
      .executeTakeFirst()

    return record ? this.#toDomain(record) : null
  }

  async findUserById(id: UserIdentifier) {
    const record = await this.transactions
      .currentDatabase()
      .selectFrom('users')
      .selectAll()
      .where('id', '=', id.toString())
      .executeTakeFirst()

    return record ? this.#toDomain(record) : null
  }

  /**
   * Also stores the verified address, so confirming a link issued for a
   * new address is what makes the change effective.
   */
  async markEmailVerified(id: UserIdentifier, email: EmailAddress, verifiedAt: Date) {
    const record = await this.transactions
      .currentDatabase()
      .updateTable('users')
      .set({ email: email.toString(), email_verified_at: verifiedAt, updated_at: verifiedAt })
      .where('id', '=', id.toString())
      .returningAll()
      .executeTakeFirstOrThrow()

    return this.#toDomain(record)
  }

  async updateName(id: UserIdentifier, name: string | null) {
    await this.transactions
      .currentDatabase()
      .updateTable('users')
      .set({ name, updated_at: new Date() })
      .where('id', '=', id.toString())
      .execute()
  }

  async updatePassword(id: UserIdentifier, passwordHash: string) {
    const record = await this.transactions
      .currentDatabase()
      .updateTable('users')
      .set({ password: passwordHash, updated_at: new Date() })
      .where('id', '=', id.toString())
      .returningAll()
      .executeTakeFirstOrThrow()

    return this.#toDomain(record)
  }

  async linkGoogleAccount(id: UserIdentifier, googleId: string) {
    const record = await this.transactions
      .currentDatabase()
      .updateTable('users')
      .set({ google_id: googleId, updated_at: new Date() })
      .where('id', '=', id.toString())
      .returningAll()
      .executeTakeFirstOrThrow()

    return this.#toDomain(record)
  }

  async deleteUser(id: UserIdentifier) {
    await this.transactions
      .currentDatabase()
      .deleteFrom('users')
      .where('id', '=', id.toString())
      .execute()
  }

  #toDomain(record: Selectable<Users>) {
    const email = EmailAddress.create(record.email)

    if (!email.ok) {
      throw new Error(`Invalid email address persisted for user ${record.id}`)
    }

    return User.create({
      id: UserIdentifier.fromString(record.id),
      name: record.name,
      email: email.value,
      passwordHash: record.password,
      googleId: record.google_id,
      emailVerifiedAt: record.email_verified_at,
    })
  }
}
