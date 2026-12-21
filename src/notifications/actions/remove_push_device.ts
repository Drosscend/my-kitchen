import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { PushSubscriptionRepository } from '#notifications/repositories/push_subscription_repository';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

export interface PushDeviceNotFoundError {
	type: 'push_device_not_found';
}

@inject()
export class RemovePushDevice {
	static readonly validator = vine.create({
		deviceId: vine.string(),
	});

	constructor(private readonly subscriptions: PushSubscriptionRepository) {}

	async execute(
		actor: User,
		input: InferInput<typeof RemovePushDevice.validator>,
	): Promise<Result<void, PushDeviceNotFoundError>> {
		const { deviceId } = await RemovePushDevice.validator.validate(input);
		const isRemoved = await this.subscriptions.remove(actor.getIdentifier(), deviceId);

		return isRemoved ? ok(undefined) : err({ type: 'push_device_not_found' });
	}
}
