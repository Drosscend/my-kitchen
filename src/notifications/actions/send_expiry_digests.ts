import { inject } from '@adonisjs/core';
import logger from '@adonisjs/core/services/logger';
import mail from '@adonisjs/mail/services/main';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { InventoryQuery, type IngredientView } from '#inventory/queries/inventory_query';
import { NotifyDevices } from '#notifications/actions/notify_devices';
import {
	expiryDigestOf,
	type HouseholdExpiryAlerts,
	isExpiryAlertStatus,
	noticeKey,
	type ExpiryAlert,
} from '#notifications/domain/expiry_alert';
import { signUnsubscribeToken } from '#notifications/domain/unsubscribe_token';
import ExpiryDigestMail from '#notifications/mails/expiry_digest_mail';
import {
	ExpiryDigestRecipientsQuery,
	type ExpiryDigestRecipient,
} from '#notifications/queries/expiry_digest_recipients_query';
import { HouseholdAlertsQuery } from '#notifications/queries/household_alerts_query';
import { ExpiryNoticeRepository } from '#notifications/repositories/expiry_notice_repository';
import { NotificationRepository } from '#notifications/repositories/notification_repository';
import { notificationMessage } from '#notifications/services/notification_message';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { UserIdentifier } from '#identity/domain/user_identifier';

function expiryAlerts(item: IngredientView): ExpiryAlert[] {
	return item.batches.flatMap((batch) => {
		const { expiresOn, expiryKind, daysLeft, expiryStatus } = batch;

		const isDatedAlert =
			expiresOn !== null && expiryKind !== null && daysLeft !== null && isExpiryAlertStatus(expiryStatus);

		return isDatedAlert
			? [
					{
						batchId: batch.id,
						ingredientName: item.name,
						quantity: batch.quantity,
						unit: batch.unit,
						container: batch.container,
						size: batch.size,
						status: expiryStatus,
						expiresOn,
						expiryKind,
						daysLeft,
					},
				]
			: [];
	});
}

function keepAlerts(pantries: HouseholdExpiryAlerts[], isKept: (alert: ExpiryAlert) => boolean) {
	return pantries.flatMap((pantry) => {
		const alerts = pantry.alerts.filter(isKept);

		return alerts.length > 0 ? [{ ...pantry, alerts }] : [];
	});
}

/**
 * The bell gets a notification per household, the devices and the mail one for them all. The bell and its memory are
 * saved together before the push leaves, so neither a mail that fails nor a restart repeats them.
 */
@inject()
export class SendExpiryDigests {
	constructor(
		private readonly recipients: ExpiryDigestRecipientsQuery,
		private readonly households: HouseholdAlertsQuery,
		private readonly inventory: InventoryQuery,
		private readonly notices: ExpiryNoticeRepository,
		private readonly notifications: NotificationRepository,
		private readonly devices: NotifyDevices,
		private readonly transactions: TransactionManager,
	) {}

	async execute(at = new Date()) {
		await this.notices.deleteOrphans();
		let sent = 0;
		let failed = 0;

		for (const recipient of await this.recipients.execute(at)) {
			try {
				const isTold = await this.#tell(recipient);
				sent += isTold ? 1 : 0;
			} catch (error) {
				logger.error({ err: error, userId: recipient.userId.toString() }, 'expiry digest failed');
				failed += 1;
			}
		}

		return { sent, failed };
	}

	async #tell({ userId, expiryMail, ...recipient }: ExpiryDigestRecipient) {
		const notices = await this.notices.findForUser(userId);

		const pantries = await this.#pantriesOf({
			id: userId.toString(),
			locale: recipient.locale,
			timeZone: recipient.timeZone,
		});

		const untold = keepAlerts(pantries, (alert) => notices.get(alert.batchId)?.key !== noticeKey(alert));

		if (untold.length > 0) {
			await this.#notify(userId, untold, { isMailPending: expiryMail });
		}

		if (!expiryMail) {
			return untold.length > 0;
		}

		const unmailed = keepAlerts(pantries, (alert) => {
			const notice = notices.get(alert.batchId);

			return notice?.key !== noticeKey(alert) || notice.isMailPending;
		});

		if (unmailed.length === 0) {
			return false;
		}

		await mail.send(
			new ExpiryDigestMail(recipient, {
				households: unmailed,
				unsubscribeToken: signUnsubscribeToken(userId),
			}),
		);
		await this.#remember(userId, unmailed, { isMailPending: false });

		return true;
	}

	async #notify(userId: UserIdentifier, pantries: HouseholdExpiryAlerts[], options: { isMailPending: boolean }) {
		await this.transactions.run(async () => {
			for (const pantry of pantries) {
				await this.notifications.create({
					userId,
					householdId: HouseholdIdentifier.fromString(pantry.householdId),
					content: { type: 'expiry_digest', ...expiryDigestOf([pantry]) },
				});
			}

			await this.#remember(userId, pantries, options);
		});

		await this.devices.execute({
			userId,
			alert: 'expiry',
			message: (i18n) => notificationMessage(i18n, { type: 'expiry_digest', ...expiryDigestOf(pantries) }),
		});
	}

	#remember(userId: UserIdentifier, pantries: HouseholdExpiryAlerts[], options: { isMailPending: boolean }) {
		return this.notices.record(
			userId,
			pantries.flatMap((pantry) => pantry.alerts),
			options,
		);
	}

	async #pantriesOf(actor: Pick<User, 'id' | 'locale' | 'timeZone'>) {
		const households = await this.households.execute(actor);
		const pantries: HouseholdExpiryAlerts[] = [];

		for (const household of households.filter(({ isFollowed }) => isFollowed)) {
			const householdId = household.id.toString();
			const ingredients = await this.inventory.execute(actor, { householdId });
			pantries.push({ householdId, householdName: household.name, alerts: (ingredients ?? []).flatMap(expiryAlerts) });
		}

		return pantries;
	}
}
