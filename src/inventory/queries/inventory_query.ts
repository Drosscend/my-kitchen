import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { sql } from 'kysely';
import { daysUntil, today } from '#core/dates';
import { roundQuantity } from '#core/quantity';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import {
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	isPerishable,
	parseCatalogValues,
	parseUnit,
	type Container,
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
import {
	batchAmount,
	isLowStock,
	parsePack,
	stockContainer,
	stockStep,
	usualAmount,
} from '#inventory/domain/ingredient';
import { ExpiryWarningsQuery } from '#inventory/queries/expiry_warnings_query';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { User } from '#identity/domain/user';
import type { Amount } from '#inventory/domain/amount';
import type { InferInput } from '@vinejs/vine/types';

/**
 * The amount is the one of the batch in its own terms, 1 kg for a packet of 1 kg in an ingredient counted in pieces.
 */
interface BatchView extends Amount {
	id: string;
	expiresOn: string | null;
	expiryKind: ExpiryKind | null;
	expiryStatus: ExpiryStatus;
	daysLeft: number | null;
}

/**
 * `expiryStatus`, `expiresOn` and `daysLeft` come from the most urgent dated batch. No batch shows a date once the
 * household follows none.
 */
export interface IngredientView {
	id: string;
	name: string;
	quantity: number;
	unit: IngredientUnit;
	container: Container | null;
	step: number;
	category: IngredientCategory;
	state: IngredientState;
	lowStockThreshold: number;
	isLowStock: boolean;
	usualAmount: Amount;
	isPerishable: boolean;
	batches: BatchView[];
	expiryStatus: ExpiryStatus;
	isUrgent: boolean;
	urgency: number;
	expiresOn: string | null;
	daysLeft: number | null;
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
 * Freezing suspends expiry.
 */
function expiresWithin(item: IngredientView, days: number) {
	return item.batches.some(
		(batch) => batch.expiryStatus !== 'none' && batch.daysLeft !== null && batch.daysLeft <= days,
	);
}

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
		private readonly settings: InventorySettingsQuery,
		private readonly transactions: TransactionManager,
		private readonly expiryWarnings: ExpiryWarningsQuery,
	) {}

	async execute(
		actor: Pick<User, 'id' | 'locale' | 'timeZone'>,
		input: InferInput<typeof InventoryQuery.validator>,
	): Promise<IngredientView[] | null> {
		const { householdId, search, expiringWithinDays, ...filters } = await InventoryQuery.validator.validate(input);
		const settings = await this.settings.execute(actor, householdId);

		if (!settings) {
			return null;
		}

		const database = this.transactions.currentDatabase();

		let query = database
			.selectFrom('ingredients')
			.select([
				'id',
				'name',
				'unit',
				'category',
				'state',
				'low_stock_threshold',
				'last_batch_container',
				'last_batch_size',
				'last_batch_size_unit',
				'updated_at',
			])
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
					'ingredient_batches.container',
					'ingredient_batches.size',
					'ingredient_batches.size_unit',
					'ingredient_batches.expires_on',
					'ingredient_batches.expiry_kind',
				])
				.where('ingredients.household_id', '=', householdId.toString())
				.orderBy(sql`ingredient_batches.expires_on asc nulls last`)
				.orderBy('ingredient_batches.created_at')
				.execute(),
			this.expiryWarnings.execute(actor, householdId),
		]);

		const currentDay = today(actor.timeZone);
		const warningDays = new Map(warnings?.map((warning) => [warning.category, warning.warningDays]));
		const batchesByIngredient = Map.groupBy(batchRecords, (batch) => batch.ingredient_id);

		return records
			.map((record): IngredientView => {
				const unit = parseUnit(record.unit);
				const { category, state } = parseCatalogValues(record);

				const stock = (batchesByIngredient.get(record.id) ?? []).map((batch) => ({ ...batch, ...parsePack(batch) }));

				const lastPack = parsePack({
					container: record.last_batch_container,
					size: record.last_batch_size,
					size_unit: record.last_batch_size_unit,
				});

				const batches = stock.map((batch): BatchView => {
					const expiry = settings.tracksExpiry ? parseExpiry(batch) : null;

					return {
						id: batch.id,
						...batchAmount(batch, unit),
						expiresOn: expiry?.on ?? null,
						expiryKind: expiry?.kind ?? null,
						expiryStatus: expiryStatus(expiry, {
							category,
							state,
							today: currentDay,
							warningDays: warningDays.get(category) ?? warningDaysFor(category),
						}),
						daysLeft: expiry ? daysUntil(expiry.on, currentDay) : null,
					};
				});

				const quantity = roundQuantity(stock.reduce((total, batch) => total + batch.quantity, 0));
				const urgent = mostUrgent(batches);

				return {
					id: record.id,
					name: record.name,
					quantity,
					unit,
					container: stockContainer(unit, stock, lastPack),
					step: stockStep(quantity, unit, stock),
					category,
					state,
					lowStockThreshold: record.low_stock_threshold,
					isLowStock: isLowStock(quantity, record.low_stock_threshold),
					usualAmount: usualAmount(unit, lastPack),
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
