import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { NotificationSettingsRepository } from '#notifications/repositories/notification_settings_repository';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

@inject()
export class UpdateNotificationSettings {
	static readonly validator = vine.create({
		expiryMail: vine.boolean().optional(),
		expiryPush: vine.boolean().optional(),
		securityPush: vine.boolean().optional(),
		cookingPush: vine.boolean().optional(),
		householdCookingPush: vine.boolean().optional(),
		invitationPush: vine.boolean().optional(),
		householdPush: vine.boolean().optional(),
		announcementPush: vine.boolean().optional(),
	});

	constructor(private readonly settings: NotificationSettingsRepository) {}

	async execute(actor: User, input: InferInput<typeof UpdateNotificationSettings.validator>) {
		const changes = await UpdateNotificationSettings.validator.validate(input);
		await this.settings.save(actor.getIdentifier(), changes);
	}
}
