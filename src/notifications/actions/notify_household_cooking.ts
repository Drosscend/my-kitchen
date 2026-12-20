import { inject } from '@adonisjs/core'
import { HouseholdDetailsQuery } from '#households/queries/household_details_query'
import { UserIdentifier } from '#identity/domain/user_identifier'
import { NotifyDevices } from '#notifications/actions/notify_devices'
import { MutedMembersQuery } from '#notifications/queries/muted_members_query'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'

export interface NotifyHouseholdCookingParams {
  householdId: HouseholdIdentifier
  /**
   * The member who started the recipe, who needs no telling.
   */
  userId: UserIdentifier
  code: string
  recipeTitle: string
}

/**
 * Pushes a recipe a member started to the other members of the household
 * who turned the alert on and still follow it, all at once.
 */
@inject()
export class NotifyHouseholdCooking {
  constructor(
    private readonly households: HouseholdDetailsQuery,
    private readonly mutedMembers: MutedMembersQuery,
    private readonly devices: NotifyDevices
  ) {}

  async execute(params: NotifyHouseholdCookingParams) {
    const [{ members }, muted] = await Promise.all([
      this.households.execute(params.householdId),
      this.mutedMembers.execute(params.householdId),
    ])
    const starter = members.find((member) => member.id === params.userId.toString())

    if (!starter) {
      return
    }

    await Promise.all(
      members
        .filter((member) => member.id !== starter.id && !muted.has(member.id))
        .map((member) =>
          this.devices.execute({
            userId: UserIdentifier.fromString(member.id),
            alert: 'householdCooking',
            message: {
              title: params.recipeTitle,
              body: `${starter.name} vient de lancer cette recette. Touche pour la suivre.`,
              url: `/cook/${params.code}`,
            },
          })
        )
    )
  }
}
