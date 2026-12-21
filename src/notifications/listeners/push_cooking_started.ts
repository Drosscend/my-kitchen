import { inject } from '@adonisjs/core';
import { NotifyDevices } from '#notifications/actions/notify_devices';
import { NotifyHouseholdCooking } from '#notifications/actions/notify_household_cooking';
import type { CookingStarted } from '#cooking/events/cooking_started';

@inject()
export default class PushCookingStarted {
	constructor(
		private readonly devices: NotifyDevices,
		private readonly household: NotifyHouseholdCooking,
	) {}

	async handle({ user, session }: CookingStarted) {
		await Promise.all([
			this.devices.execute({
				userId: user.getIdentifier(),
				alert: 'cooking',
				exceptEndpoint: session.device,
				message: {
					title: session.recipeTitle,
					body: 'Recette lancée sur un autre appareil. Touche pour la suivre ici.',
					url: `/cook/${session.code}`,
				},
			}),
			this.household.execute(user, {
				householdId: session.householdId.toString(),
				code: session.code,
				recipeTitle: session.recipeTitle,
			}),
		]);
	}
}
