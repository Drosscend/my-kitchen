import { inject } from '@adonisjs/core';
import { NotifyDevices } from '#notifications/actions/notify_devices';
import { NotifyMembers } from '#notifications/actions/notify_members';
import type { CookingStarted } from '#cooking/events/cooking_started';

@inject()
export default class NotifyCookingStarted {
	constructor(
		private readonly devices: NotifyDevices,
		private readonly notifyMembers: NotifyMembers,
	) {}

	async handle({ user, session }: CookingStarted) {
		await Promise.all([
			this.devices.execute({
				userId: user.getIdentifier(),
				alert: 'cooking',
				exceptDeviceId: session.deviceId,
				message: (i18n) => ({
					title: session.recipeTitle,
					body: i18n.t('push.cooking.other_device'),
					url: `/cook/${session.code}`,
				}),
			}),
			this.notifyMembers.execute({
				householdId: session.householdId,
				except: user.getIdentifier(),
				content: {
					type: 'household_cooking',
					recipeTitle: session.recipeTitle,
					memberName: user.name,
					code: session.code,
				},
			}),
		]);
	}
}
