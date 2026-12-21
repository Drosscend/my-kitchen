import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { readUnsubscribeToken } from '#notifications/domain/unsubscribe_token';
import { NotificationSettingsRepository } from '#notifications/repositories/notification_settings_repository';
import type { InferInput } from '@vinejs/vine/types';

export interface InvalidUnsubscribeTokenError {
	type: 'invalid_unsubscribe_token';
}

/**
 * Turns off the morning mail of the account its link was signed for, with
 * no one signed in.
 */
@inject()
export class UnsubscribeFromExpiryMail {
	static readonly validator = vine.create({
		token: vine.string(),
	});

	constructor(private readonly settings: NotificationSettingsRepository) {}

	async execute(
		input: InferInput<typeof UnsubscribeFromExpiryMail.validator>,
	): Promise<Result<void, InvalidUnsubscribeTokenError>> {
		const { token } = await UnsubscribeFromExpiryMail.validator.validate(input);
		const userId = readUnsubscribeToken(token);

		if (!userId) {
			return err({ type: 'invalid_unsubscribe_token' });
		}

		await this.settings.save(userId, { expiryMail: false });

		return ok(undefined);
	}
}
