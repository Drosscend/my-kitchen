import { inject } from '@adonisjs/core'
import { sql } from 'kysely'
import {
  type CookingSession,
  type CookingSessionState,
  generateSessionCode,
} from '#cooking/domain/cooking_session'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { UserIdentifier } from '#identity/domain/user_identifier'
import type { RecipeView } from '#recipes/queries/recipe_query'

/**
 * The demo session belongs to no household and nobody started it.
 */
interface CreateSessionPayload {
  householdId: HouseholdIdentifier | null
  startedById: UserIdentifier | null
  recipe: RecipeView
  state: CookingSessionState
  expiresAt: Date
}

interface UpdateSessionPayload {
  code: string
  state: CookingSessionState
  updatedAt: Date
  expiresAt: Date
}

const CODE_ATTEMPTS = 10

@inject()
export class CookingSessionRepository {
  constructor(private readonly transactions: TransactionManager) {}

  /**
   * Draws six digit codes until one is free, null after ten taken ones.
   */
  async create(payload: CreateSessionPayload) {
    for (let attempt = 0; attempt < CODE_ATTEMPTS; attempt++) {
      const code = generateSessionCode()

      if (await this.#insert(code, payload)) {
        return code
      }
    }

    return null
  }

  /**
   * False when the code is already taken. Objects go to postgres.js as
   * they are: a pre-serialized string would be stored as a JSON string,
   * not as the document.
   */
  async #insert(code: string, payload: CreateSessionPayload) {
    const inserted = await this.transactions
      .currentDatabase()
      .insertInto('cooking_sessions')
      .values({
        code,
        household_id: payload.householdId?.toString() ?? null,
        started_by_id: payload.startedById?.toString() ?? null,
        recipe: sql`${payload.recipe}::jsonb`,
        state: sql`${payload.state}::jsonb`,
        expires_at: payload.expiresAt,
      })
      .onConflict((conflict) => conflict.column('code').doNothing())
      .returning('code')
      .executeTakeFirst()

    return inserted !== undefined
  }

  /**
   * Locks the row until the caller's transaction ends, so two updates
   * of the same session are applied one after the other.
   */
  async findLiveForUpdate(code: string, now: Date): Promise<CookingSession | null> {
    const record = await this.transactions
      .currentDatabase()
      .selectFrom('cooking_sessions')
      .select((eb) => [
        'code',
        'updated_at as updatedAt',
        // Both columns are written by this repository from the typed values.
        eb.ref('recipe').$castTo<RecipeView>().as('recipe'),
        eb.ref('state').$castTo<CookingSessionState>().as('state'),
      ])
      .where('code', '=', code)
      .where('expires_at', '>', now)
      .forUpdate()
      .executeTakeFirst()

    return record ?? null
  }

  async update(payload: UpdateSessionPayload) {
    await this.transactions
      .currentDatabase()
      .updateTable('cooking_sessions')
      .set({
        state: sql`${payload.state}::jsonb`,
        updated_at: payload.updatedAt,
        expires_at: payload.expiresAt,
      })
      .where('code', '=', payload.code)
      .execute()
  }

  async deleteExpired(now: Date) {
    await this.transactions
      .currentDatabase()
      .deleteFrom('cooking_sessions')
      .where('expires_at', '<=', now)
      .execute()
  }
}
