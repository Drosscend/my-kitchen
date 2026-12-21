import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { deviceLabel } from '#notifications/domain/device_label';
import { PushSubscriptionRepository } from '#notifications/repositories/push_subscription_repository';
import { resolvesToPublicAddresses } from '#shared/services/public_host';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

export interface PushServiceRefusedError {
	type: 'push_service_refused';
}

/**
 * Adds the browser of the user, from the subscription it created with the
 * VAPID public key. The server posts to its endpoint later, so an address
 * inside the private network, or on another port than HTTPS, is refused.
 */
@inject()
export class AddPushDevice {
	static readonly validator = vine.create({
		endpoint: vine
			.string()
			.url({ protocols: ['https'], require_protocol: true })
			.maxLength(2048),
		keys: vine.object({
			p256dh: vine.string().maxLength(255),
			auth: vine.string().maxLength(255),
		}),
		userAgent: vine.string().optional(),
	});

	constructor(private readonly subscriptions: PushSubscriptionRepository) {}

	async execute(
		actor: User,
		input: InferInput<typeof AddPushDevice.validator>,
	): Promise<Result<void, PushServiceRefusedError>> {
		const { endpoint, keys, userAgent = '' } = await AddPushDevice.validator.validate(input);
		const { hostname, port } = new URL(endpoint);

		// The URL drops the port when it is the one of its protocol.
		const isPublic = port === '' && (await resolvesToPublicAddresses(hostname));

		if (!isPublic) {
			return err({ type: 'push_service_refused' });
		}

		await this.subscriptions.save({
			userId: actor.getIdentifier(),
			endpoint,
			p256dh: keys.p256dh,
			auth: keys.auth,
			label: deviceLabel(userAgent),
		});

		return ok(undefined);
	}
}
