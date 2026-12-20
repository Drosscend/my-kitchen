import { inject } from '@adonisjs/core'
import { NotifyDevices } from '#notifications/actions/notify_devices'
import { NotifyHouseholdCooking } from '#notifications/actions/notify_household_cooking'
import type { CookingStarted } from '#cooking/cooking_started'

@inject()
export default class PushCookingStarted {
  constructor(
    private readonly devices: NotifyDevices,
    private readonly household: NotifyHouseholdCooking
  ) {}

  async handle(started: CookingStarted) {
    await Promise.all([
      this.devices.execute({
        userId: started.userId,
        alert: 'cooking',
        exceptEndpoint: started.device,
        message: {
          title: started.recipeTitle,
          body: 'Recette lancée sur un autre appareil. Touche pour la suivre ici.',
          url: `/cook/${started.code}`,
        },
      }),
      this.household.execute(started),
    ])
  }
}
