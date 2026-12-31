import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { DateTime } from 'luxon';
import { NotificationRepository } from '#notifications/repositories/notification_repository';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

/**
 * The reader says the latest one they saw: one that arrived since then stays unread.
 */
@inject()
export class MarkNotificationsRead {
	static readonly validator = vine.create({
		until: vine.date({ formats: ['iso8601'] }),
	});

	constructor(private readonly notifications: NotificationRepository) {}

	async execute(actor: User, input: InferInput<typeof MarkNotificationsRead.validator>) {
		const { until } = await MarkNotificationsRead.validator.validate(input);
		const readUntil = DateTime.min(DateTime.fromJSDate(until), DateTime.now());

		await this.notifications.markReadUntil(actor.getIdentifier(), readUntil.toJSDate());
	}
}
