import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { sql } from 'kysely';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import {
	EXPIRY_KINDS,
	INGREDIENT_CATEGORIES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_STATES,
	isPerishable,
	parseCatalogValues,
	roundQuantity,
	unitLabel,
	type ExpiryKind,
	type IngredientCategory,
	type IngredientState,
	type IngredientUnit,
} from '#inventory/domain/catalog';
import { usualExpiryKind } from '#inventory/domain/common_products';
import {
	expiryStatus,
	isMoreUrgent,
	isUrgent,
	parseExpiry,
	urgencyOf,
	warningDaysFor,
	type ExpiryStatus,
} from '#inventory/domain/expiry';
import { isLowStock } from '#inventory/domain/ingredient';
import { ExpiryWarningsQuery } from '#inventory/queries/expiry_warnings_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import { daysUntil, today } from '#utils/dates';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

interface BatchView {
	id: string;
	quantity: number;
	expiresOn: string | null;
	expiryKind: ExpiryKind | null;
	expiryKindLabel: string | null;
	expiryStatus: ExpiryStatus;
	daysLeft: number | null;
}

/**
 * `expiryStatus`, `expiresOn` and `daysLeft` come from the most urgent
 * dated batch.
 */
export interface IngredientView {
	id: string;
	name: string;
	quantity: number;
	unit: IngredientUnit;
	unitLabel: string;
	category: IngredientCategory;
	categoryLabel: string;
	state: IngredientState;
	stateLabel: string;
	lowStockThreshold: number;
	isLowStock: boolean;
	lastBatchQuantity: number | null;
	isPerishable: boolean;
	batches: BatchView[];
	expiryStatus: ExpiryStatus;
	/**
	 * Expired, soon or to check.
	 */
	isUrgent: boolean;
	/**
	 * The higher, the sooner to eat.
	 */
	urgency: number;
	expiresOn: string | null;
	daysLeft: number | null;
	/**
	 * The kind a new batch starts with.
	 */
	defaultExpiryKind: ExpiryKind;
	updatedAt: Date;
}

function escapeLikePattern(value: string) {
	return value.replace(/[\\%_]/g, '\\$&');
}

function mostUrgent(batches: BatchView[]) {
	return batches
		.filter((batch) => batch.expiresOn !== null)
		.reduce<BatchView | null>(
			(pick, batch) => (!pick || isMoreUrgent(batch.expiryStatus, pick.expiryStatus) ? batch : pick),
			null,
		);
}

/**
 * Frozen batches never count: freezing suspends expiry.
 */
function expiresWithin(item: IngredientView, days: number) {
	return item.batches.some(
		(batch) => batch.expiryStatus !== 'none' && batch.daysLeft !== null && batch.daysLeft <= days,
	);
}

/**
 * The pantry of one household, with the stock and expiry rules already applied
 * so the client only filters and sorts. The search matches the name
 * literally, whatever its case and accents. Batches come in consumption order.
 * Null for a stranger.
 */
@inject()
export class InventoryQuery {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		search: vine.string().trim().optional(),
		category: vine.enum(INGREDIENT_CATEGORY_VALUES).optional(),
		state: vine.enum(INGREDIENT_STATE_VALUES).optional(),
		lowStockOnly: vine.boolean({ strict: true }).optional(),
		expiringWithinDays: vine.number().withoutDecimals().min(0).optional(),
	});

	constructor(
		private readonly roles: HouseholdRoleQuery,
		private readonly transactions: TransactionManager,
		private readonly expiryWarnings: ExpiryWarningsQuery,
	) {}

	async execute(
		actor: Pick<User, 'id'>,
		input: InferInput<typeof InventoryQuery.validator>,
	): Promise<IngredientView[] | null> {
		const { householdId, search, expiringWithinDays, ...filters } = await InventoryQuery.validator.validate(input);
		const role = await this.roles.execute(actor, householdId);

		if (!role) {
			return null;
		}

		const database = this.transactions.currentDatabase();

		let query = database
			.selectFrom('ingredients')
			.select(['id', 'name', 'unit', 'category', 'state', 'low_stock_threshold', 'last_batch_quantity', 'updated_at'])
			.where('household_id', '=', householdId.toString());

		if (search) {
			query = query.where(sql<boolean>`unaccent(name) ilike unaccent(${`%${escapeLikePattern(search)}%`})`);
		}

		if (filters.category) {
			query = query.where('category', '=', filters.category);
		}

		if (filters.state) {
			query = query.where('state', '=', filters.state);
		}

		const [records, batchRecords, warnings] = await Promise.all([
			query.orderBy('name').execute(),
			database
				.selectFrom('ingredient_batches')
				.innerJoin('ingredients', 'ingredients.id', 'ingredient_batches.ingredient_id')
				.select([
					'ingredient_batches.id',
					'ingredient_batches.ingredient_id',
					'ingredient_batches.quantity',
					'ingredient_batches.expires_on',
					'ingredient_batches.expiry_kind',
				])
				.where('ingredients.household_id', '=', householdId.toString())
				.orderBy(sql`ingredient_batches.expires_on asc nulls last`)
				.orderBy('ingredient_batches.created_at')
				.execute(),
			this.expiryWarnings.execute(actor, householdId),
		]);

		const currentDay = today();
		const warningDays = new Map(warnings?.map((warning) => [warning.category, warning.warningDays]));
		const batchesByIngredient = Map.groupBy(batchRecords, (batch) => batch.ingredient_id);

		return records
			.map((record): IngredientView => {
				const { unit, category, state } = parseCatalogValues(record);

				const batches = (batchesByIngredient.get(record.id) ?? []).map((batch): BatchView => {
					const expiry = parseExpiry(batch);

					return {
						id: batch.id,
						quantity: batch.quantity,
						expiresOn: expiry?.on ?? null,
						expiryKind: expiry?.kind ?? null,
						expiryKindLabel: expiry ? EXPIRY_KINDS[expiry.kind].label : null,
						expiryStatus: expiryStatus(expiry, {
							category,
							state,
							today: currentDay,
							warningDays: warningDays.get(category) ?? warningDaysFor(category),
						}),
						daysLeft: expiry ? daysUntil(expiry.on, currentDay) : null,
					};
				});

				const quantity = roundQuantity(batches.reduce((total, batch) => total + batch.quantity, 0));
				const urgent = mostUrgent(batches);

				return {
					id: record.id,
					name: record.name,
					quantity,
					unit,
					unitLabel: unitLabel(unit, quantity),
					category,
					categoryLabel: INGREDIENT_CATEGORIES[category].label,
					state,
					stateLabel: INGREDIENT_STATES[state].label,
					lowStockThreshold: record.low_stock_threshold,
					isLowStock: isLowStock(quantity, record.low_stock_threshold),
					lastBatchQuantity: record.last_batch_quantity,
					isPerishable: isPerishable(state, category),
					batches,
					expiryStatus: urgent?.expiryStatus ?? 'none',
					isUrgent: isUrgent(urgent?.expiryStatus ?? 'none'),
					urgency: urgencyOf(urgent?.expiryStatus ?? 'none'),
					expiresOn: urgent?.expiresOn ?? null,
					daysLeft: urgent?.daysLeft ?? null,
					defaultExpiryKind: usualExpiryKind({ name: record.name, category, state }),
					updatedAt: record.updated_at,
				};
			})
			.filter((item) => !filters.lowStockOnly || item.isLowStock)
			.filter((item) => expiringWithinDays === undefined || expiresWithin(item, expiringWithinDays));
	}
}
