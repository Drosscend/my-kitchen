import { URGENT_STATUSES } from '#inventory/domain/expiry';
import type { Amount } from '#inventory/domain/amount';
import type { ExpiryKind } from '#inventory/domain/catalog';

export type ExpiryAlertStatus = (typeof URGENT_STATUSES)[number];

export interface ExpiryAlert extends Amount {
	batchId: string;
	ingredientName: string;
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

export interface ExpiryDigest {
	ingredientName: string;
	counts: { status: ExpiryAlertStatus; count: number }[];
	households: { id: string; name: string }[];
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

export function expiryDigestOf(pantries: HouseholdExpiryAlerts[]): ExpiryDigest {
	const groups = groupExpiryAlerts(pantries.flatMap((pantry) => pantry.alerts));

	return {
		ingredientName: groups[0].alerts[0].ingredientName,
		counts: groups.map(({ status, alerts }) => ({ status, count: alerts.length })),
		households: pantries.map(({ householdId, householdName }) => ({ id: householdId, name: householdName })),
	};
}

export function inventoryPathOf({ households }: ExpiryDigest) {
	return households.length === 1 ? `/households/${households[0].id}/inventory` : '/inventory';
}

/**
 * A batch is told again once its status or its date changes.
 */
export function noticeKey(notice: { status: string; expiresOn: string }) {
	return `${notice.status}:${notice.expiresOn}`;
}
