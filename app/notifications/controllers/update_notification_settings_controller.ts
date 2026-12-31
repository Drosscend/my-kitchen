import { inject } from '@adonisjs/core';
import { UpdateNotificationSettings } from '#notifications/actions/update_notification_settings';
import type { HttpContext } from '@adonisjs/core/http';

@inject()
export default class UpdateNotificationSettingsController {
	static readonly validator = UpdateNotificationSettings.validator;

	constructor(private readonly updateNotificationSettings: UpdateNotificationSettings) {}

	async execute({ request, response, auth, session, i18n }: HttpContext) {
		await this.updateNotificationSettings.execute(
			auth.getUserOrFail(),
			request.only([
				'expiryMail',
				'expiryPush',
				'securityPush',
				'cookingPush',
				'householdCookingPush',
				'invitationPush',
				'householdPush',
				'announcementPush',
			]),
		);

		session.flash('success', i18n.t('notices.notifications_saved'));

		return response.redirect().toRoute('account.show');
	}
}
