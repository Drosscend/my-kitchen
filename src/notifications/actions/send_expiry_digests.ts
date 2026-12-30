import { inject } from '@adonisjs/core';
import logger from '@adonisjs/core/services/logger';
import mail from '@adonisjs/mail/services/main';
import { InventoryQuery, type IngredientView } from '#inventory/queries/inventory_query';
import { NotifyDevices } from '#notifications/actions/notify_devices';
import {
	type HouseholdExpiryAlerts,
	isExpiryAlertStatus,
	noticeKey,
	type ExpiryAlert,
} from '#notifications/domain/expiry_alert';
import { signUnsubscribeToken } from '#notifications/domain/unsubscribe_token';
import ExpiryDigestMail from '#notifications/mails/expiry_digest_mail';
import { expiryDigestHeadline, expiryDigestSummary } from '#notifications/mails/expiry_digest_texts';
import {
	ExpiryDigestRecipientsQuery,
	type ExpiryDigestRecipient,
} from '#notifications/queries/expiry_digest_recipients_query';
import { HouseholdAlertsQuery } from '#notifications/queries/household_alerts_query';
import { ExpiryNoticeRepository } from '#notifications/repositories/expiry_notice_repository';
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

function inventoryPath(pantries: HouseholdExpiryAlerts[]) {
	return pantries.length === 1 ? `/households/${pantries[0].householdId}/inventory` : '/inventory';
}

/**
 * What a channel sent is remembered as soon as it left, so neither a mail that fails nor a restart repeats a push.
 */
@inject()
export class SendExpiryDigests {
	constructor(
		private readonly recipients: ExpiryDigestRecipientsQuery,
		private readonly households: HouseholdAlertsQuery,
		private readonly inventory: InventoryQuery,
		private readonly notices: ExpiryNoticeRepository,
		private readonly devices: NotifyDevices,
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
		const isPushed = untold.length > 0 && (await this.#push(userId, untold));

		if (isPushed) {
			await this.#remember(userId, untold, { isMailPending: expiryMail });
		}

		if (!expiryMail) {
			return isPushed;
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
				inventoryPath: inventoryPath(unmailed),
				unsubscribeToken: signUnsubscribeToken(userId),
			}),
		);
		await this.#remember(userId, unmailed, { isMailPending: false });

		return true;
	}

	async #push(userId: UserIdentifier, pantries: HouseholdExpiryAlerts[]) {
		const alerts = pantries.flatMap((pantry) => pantry.alerts);

		const reached = await this.devices.execute({
			userId,
			alert: 'expiry',
			message: (i18n) => ({
				title: expiryDigestHeadline(i18n, alerts),
				body: expiryDigestSummary(i18n, alerts),
				url: inventoryPath(pantries),
			}),
		});

		return reached > 0;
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
