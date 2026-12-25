import { URGENT_STATUSES } from '#inventory/domain/expiry';
import type { ExpiryKind, IngredientUnit } from '#inventory/domain/catalog';

export type ExpiryAlertStatus = (typeof URGENT_STATUSES)[number];

export interface ExpiryAlert {
	batchId: string;
	ingredientName: string;
	quantity: number;
	unit: IngredientUnit;
	status: ExpiryAlertStatus;
	expiresOn: string;
	expiryKind: ExpiryKind;
	daysLeft: number;
}

export interface HouseholdExpiryAlerts {
	householdId: string;
	householdName: string;
	alerts: ExpiryAlert[];
}

export function isExpiryAlertStatus(status: string): status is ExpiryAlertStatus {
	return URGENT_STATUSES.some((alertStatus) => alertStatus === status);
}

export function groupExpiryAlerts(alerts: ExpiryAlert[]) {
	return URGENT_STATUSES.map((status) => ({
		status,
		alerts: alerts
			.filter((alert) => alert.status === status)
			.toSorted((a, b) => a.expiresOn.localeCompare(b.expiresOn)),
	})).filter((group) => group.alerts.length > 0);
}

/**
 * A batch is told again once its status or its date changes.
 */
export function noticeKey(notice: { status: string; expiresOn: string }) {
	return `${notice.status}:${notice.expiresOn}`;
}
