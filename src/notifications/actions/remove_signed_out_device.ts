import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { PushSubscriptionRepository } from '#notifications/repositories/push_subscription_repository';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

/**
 * Whoever holds a browser after its user signed out must not read their
 * alerts. Their other devices keep them.
 */
@inject()
export class RemoveSignedOutDevice {
	/**
	 * `device` is the push endpoint of the browser, if it has one.
	 */
	static readonly validator = vine.create({
		device: vine.string().optional(),
	});

	constructor(private readonly subscriptions: PushSubscriptionRepository) {}

	async execute(actor: User, input: InferInput<typeof RemoveSignedOutDevice.validator>) {
		const { device } = await RemoveSignedOutDevice.validator.validate(input);

		if (device) {
			await this.subscriptions.removeByEndpoint(actor.getIdentifier(), device);
		}
	}
}
