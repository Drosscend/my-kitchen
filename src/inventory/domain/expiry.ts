import { DateTime } from 'luxon';
import { daysUntil } from '#core/dates';
import { err, ok, type Result } from '#core/result';
import { productKey } from '#core/text';
import {
	defaultExpiryKind,
	INGREDIENT_CATEGORIES,
	isExpiryKind,
	isPerishable,
	type ExpiryKind,
	type IngredientCategory,
	type IngredientState,
} from '#inventory/domain/catalog';

export interface Expiry {
	on: string;
	kind: ExpiryKind;
}

/**
 * `check` is a best before date already passed: still edible, worth a look.
 */
export type ExpiryStatus = 'expired' | 'soon' | 'check' | 'ok' | 'none';

export interface InvalidExpiryDateError {
	type: 'invalid_expiry_date';
}

export interface MissingExpiryDateError {
	type: 'missing_expiry_date';
	name: string;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const URGENCY = { expired: 4, soon: 3, check: 2, ok: 1, none: 0 } satisfies Record<ExpiryStatus, number>;

/**
 * A year out of this century is a slip, such as 0026, or 9999 for what never expires: that has no date.
 */
export function validateExpiryDate(value: string): Result<string, InvalidExpiryDateError> {
	const { isValid, year } = DateTime.fromISO(value);
	const isPlausible = year >= 2000 && year < 2100;

	return ISO_DATE.test(value) && isValid && isPlausible ? ok(value) : err({ type: 'invalid_expiry_date' });
}

/**
 * A fresh product has to say it has no date, in a household that follows them.
 */
export function validateNewExpiryDate(
	{ name, state }: { name: string; state: IngredientState },
	expiresOn: string | null | undefined,
	tracksExpiry: boolean,
): Result<string | null, InvalidExpiryDateError | MissingExpiryDateError> {
	if (tracksExpiry && state === 'fresh' && expiresOn === undefined) {
		return err({ type: 'missing_expiry_date', name });
	}

	return expiresOn ? validateExpiryDate(expiresOn) : ok(null);
}

/**
 * `perishable` is for a batch that truly spoils, `shelfStable` for any other one.
 */
export interface WarningDays {
	perishable: number;
	shelfStable: number;
}

/**
 * Null where the catalog value applies.
 */
export type CustomWarningDays = Record<keyof WarningDays, number | null>;

export function warningDaysFor(category: IngredientCategory, custom?: CustomWarningDays): WarningDays {
	const defaults = INGREDIENT_CATEGORIES[category];

	return {
		perishable: custom?.perishable ?? defaults.perishableWarningDays,
		shelfStable: custom?.shelfStable ?? defaults.shelfStableWarningDays,
	};
}

interface ExpiryContext {
	category: IngredientCategory;
	state: IngredientState;
	today: string;
	warningDays: WarningDays;
}

/**
 * Freezing suspends expiry. A use by date tells a batch that truly spoils, whatever the state says.
 */
export function expiryStatus(expiry: Expiry | null, context: ExpiryContext): ExpiryStatus {
	if (!expiry || context.state === 'frozen') {
		return 'none';
	}

	const daysLeft = daysUntil(expiry.on, context.today);

	if (daysLeft < 0) {
		return expiry.kind === 'use_by' ? 'expired' : 'check';
	}

	const canSpoil = expiry.kind === 'use_by' || isPerishable(context.state, context.category);
	const warning = canSpoil ? context.warningDays.perishable : context.warningDays.shelfStable;

	return daysLeft <= warning ? 'soon' : 'ok';
}

export const URGENT_STATUSES = ['expired', 'soon', 'check'] as const;

export function isUrgent(status: ExpiryStatus) {
	return URGENT_STATUSES.some((urgent) => urgent === status);
}

export function urgencyOf(status: ExpiryStatus) {
	return URGENCY[status];
}

export function isMoreUrgent(status: ExpiryStatus, than: ExpiryStatus) {
	return URGENCY[status] > URGENCY[than];
}

interface ExpiryRecord {
	id: string;
	expires_on: string | null;
	expiry_kind: string | null;
}

/**
 * A kind outside the catalog, or a date without its kind, is corrupt data.
 */
export function parseExpiry({ id, expires_on: on, expiry_kind: kind }: ExpiryRecord): Expiry | null {
	if (on === null && kind === null) {
		return null;
	}

	if (on === null || kind === null || !isExpiryKind(kind)) {
		throw new Error(`Invalid expiry persisted for batch ${id}`);
	}

	return { on, kind };
}

const EGG_WORDS = new Set(
	['œuf', 'egg', 'ei', 'eier', 'eieren', 'huevo', 'uovo', 'uova', 'ovo', 'jajko', 'jajka'].map(productKey),
);

/**
 * Eggs are the only fresh dairy product with a best before date.
 */
export function usualExpiryKind({
	name,
	category,
	state,
}: {
	name: string;
	category: IngredientCategory;
	state: IngredientState;
}): ExpiryKind {
	const isEgg =
		category === 'dairy' &&
		productKey(name)
			.split(' ')
			.some((word) => EGG_WORDS.has(word));

	return isEgg ? 'best_before' : defaultExpiryKind(category, state);
}
