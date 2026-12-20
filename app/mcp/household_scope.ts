import { z } from 'zod'
import { toolError } from '#app/mcp/tool_result'
import { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { MemberHousehold } from '#households/queries/member_households_query'
import type { CallToolResult } from '@modelcontextprotocol/server'

/**
 * The household a tool works on, among those of the token's owner.
 */
export const householdField = z
  .string()
  .optional()
  .describe(
    "L'id du foyer, donné par list_households. Facultatif quand l'utilisateur n'a qu'un foyer."
  )

/**
 * The households of the token's owner, read on each request. A tool runs
 * in the one it names, or in the only one; with several and none named,
 * it asks the assistant to ask the user.
 */
export class HouseholdScope {
  constructor(readonly households: MemberHousehold[]) {}

  async run<TResult extends CallToolResult>(
    household: string | undefined,
    work: (householdId: HouseholdIdentifier) => Promise<TResult>
  ): Promise<TResult | CallToolResult> {
    if (household !== undefined) {
      return this.households.some(({ id }) => id === household)
        ? work(HouseholdIdentifier.fromString(household))
        : toolError(`Foyer inconnu. ${this.#describe()}`)
    }

    if (this.households.length === 1) {
      return work(HouseholdIdentifier.fromString(this.households[0].id))
    }

    return toolError(
      `L'utilisateur a plusieurs foyers : demande-lui dans lequel agir, puis passe son id dans household. ${this.#describe()}`
    )
  }

  #describe() {
    const households = this.households
      .map(({ id, name, isOwn }) => `${name} (id ${id}${isOwn ? ', le sien' : ''})`)
      .join(', ')

    return `Foyers : ${households}.`
  }
}
