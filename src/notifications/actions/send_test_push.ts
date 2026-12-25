import { inject } from '@adonisjs/core';
import logger from '@adonisjs/core/services/logger';
import i18nManager from '@adonisjs/i18n/services/main';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { PushSubscriptionRepository } from '#notifications/repositories/push_subscription_repository';
import { PushSender } from '#notifications/services/push_sender';
import type { User } from '#identity/domain/user';
import type { PushDeviceNotFoundError } from '#notifications/actions/remove_push_device';
import type { InferInput } from '@vinejs/vine/types';

interface PushDeviceGoneError {
	type: 'push_device_gone';
}

interface PushFailedError {
	type: 'push_failed';
}

export type SendTestPushError = PushDeviceNotFoundError | PushDeviceGoneError | PushFailedError;

@inject()
export class SendTestPush {
	static readonly validator = vine.create({
		deviceId: vine.string(),
	});

	constructor(
		private readonly subscriptions: PushSubscriptionRepository,
		private readonly sender: PushSender,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof SendTestPush.validator>,
	): Promise<Result<void, SendTestPushError>> {
		const { deviceId } = await SendTestPush.validator.validate(input);
		const subscription = await this.subscriptions.findOne(actor.getIdentifier(), deviceId);

		if (!subscription) {
			return err({ type: 'push_device_not_found' });
		}

		const i18n = i18nManager.locale(actor.locale);

		try {
			const outcome = await this.sender.send(subscription, {
				title: i18n.t('push.test.title'),
				body: i18n.t('push.test.body'),
				url: '/account#notifications',
			});

			if (outcome === 'gone') {
				await this.subscriptions.removeById(subscription.id);

				return err({ type: 'push_device_gone' });
			}
		} catch (error) {
			logger.error({ err: error, subscriptionId: subscription.id }, 'test push failed');

			return err({ type: 'push_failed' });
		}

		return ok(undefined);
	}
}
