import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { deviceLabel } from '#notifications/domain/device_label';
import { PushSubscriptionRepository } from '#notifications/repositories/push_subscription_repository';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

/**
 * Adds the browser of the user, from the subscription it created with the
 * VAPID public key.
 */
@inject()
export class AddPushDevice {
	/**
	 * The server posts to the endpoint later, so it must be a public HTTPS
	 * domain, never an IP address or an internal host name.
	 */
	static readonly validator = vine.create({
		endpoint: vine.string().url({
			protocols: ['https'],
			require_protocol: true,
			require_valid_protocol: true,
			host_blacklist: [/^[\d.]+$/, /:/],
		}),
		keys: vine.object({
			p256dh: vine.string(),
			auth: vine.string(),
		}),
		userAgent: vine.string().optional(),
	});

	constructor(private readonly subscriptions: PushSubscriptionRepository) {}

	async execute(actor: User, input: InferInput<typeof AddPushDevice.validator>) {
		const { endpoint, keys, userAgent = '' } = await AddPushDevice.validator.validate(input);

		await this.subscriptions.save({
			userId: actor.getIdentifier(),
			endpoint,
			p256dh: keys.p256dh,
			auth: keys.auth,
			label: deviceLabel(userAgent),
		});
	}
}
