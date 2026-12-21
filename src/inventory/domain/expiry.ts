import { err, ok, type Result } from '#core/result';
import {
	INGREDIENT_CATEGORIES,
	isExpiryKind,
	isPerishable,
	type ExpiryKind,
	type IngredientCategory,
	type IngredientState,
} from '#inventory/domain/catalog';
import { daysUntil, isValid, parseISO } from '#utils/dates';

/**
 * A calendar date, `YYYY-MM-DD`, with no time nor time zone.
 */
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
 * Dates are read in the kitchen's time zone: a batch expires at midnight
 * in Paris, whatever the server clock says.
 */
export function validateExpiryDate(value: string): Result<string, InvalidExpiryDateError> {
	const valid = ISO_DATE.test(value) && isValid(parseISO(value));

	return valid ? ok(value) : err({ type: 'invalid_expiry_date' });
}

/**
 * The date of a batch that reaches the pantry, null for none. A fresh
 * product has to say it has none.
 */
export function validateNewExpiryDate(
	{ name, state }: { name: string; state: IngredientState },
	expiresOn?: string | null,
): Result<string | null, InvalidExpiryDateError | MissingExpiryDateError> {
	if (state === 'fresh' && expiresOn === undefined) {
		return err({ type: 'missing_expiry_date', name });
	}

	return expiresOn ? validateExpiryDate(expiresOn) : ok(null);
}

/**
 * How many days before its date a batch becomes urgent: `perishable` for
 * a batch that truly spoils, `shelfStable` for any other one.
 */
export interface WarningDays {
	perishable: number;
	shelfStable: number;
}

/**
 * The days a household set, null where the catalog value applies.
 */
export type CustomWarningDays = Record<keyof WarningDays, number | null>;

/**
 * The warning days of a category, the household's own where set.
 */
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
 * Freezing suspends expiry the way it suspends perishability.
 * The state alone cannot tell a batch that truly spoils, since a new
 * ingredient starts fresh by default: a use by date, printed on the pack,
 * says it as well.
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

/**
 * Expired, soon or to check: what the pantry shows first and the digest
 * sends, from the most urgent.
 */
export const URGENT_STATUSES = ['expired', 'soon', 'check'] as const;

export function isUrgent(status: ExpiryStatus) {
	return URGENT_STATUSES.some((urgent) => urgent === status);
}

/**
 * The higher, the sooner to eat: expired first, no date last.
 */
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
 * Narrows the expiry columns of a batch: a kind outside the catalog, or a
 * date without its kind, is corrupt data.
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
