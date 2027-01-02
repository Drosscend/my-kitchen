import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { today } from '#core/dates';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { amountOf, type Amount, type InvalidPackError } from '#inventory/domain/amount';
import {
	CONTAINER_VALUES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import { validateExpiryDate, type InvalidExpiryDateError } from '#inventory/domain/expiry';
import { defaultInventorySettings } from '#inventory/domain/inventory_settings';
import { itemsBoughtAs } from '#inventory/domain/pantry_product';
import { filedLine, isRecentPurchase } from '#inventory/domain/receipt';
import { ShoppingTripIdentifier } from '#inventory/domain/shopping_trip_identifier';
import { StockChanged } from '#inventory/events/stock_changed';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { InventorySettingsRepository } from '#inventory/repositories/inventory_settings_repository';
import { ReceiptReadingRepository } from '#inventory/repositories/receipt_reading_repository';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { ShoppingTripRepository } from '#inventory/repositories/shopping_trip_repository';
import { PurchaseWriter } from '#inventory/services/purchase_writer';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type {
	InvalidPurchaseDateError,
	ReceiptAlreadyStoredError,
	ReceiptNotFoundError,
} from '#inventory/domain/receipt';
import type { InferInput } from '@vinejs/vine/types';

type StoreReceiptResult = Result<
	{ tripId: string; storedCount: number },
	| HouseholdNotFoundError
	| ReceiptNotFoundError
	| ReceiptAlreadyStoredError
	| InvalidPurchaseDateError
	| InvalidPackError
	| InvalidExpiryDateError
>;

/**
 * A receipt says what was bought, whatever the list wanted: what it names leaves the list, kept in the pantry or not. What
 * an old one names stays on the list, unless it goes to the pantry.
 */
@inject()
export class StoreReceipt {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		readingId: vine.string().optional(),
		shop: vine
			.object({
				name: vine.string().trim().minLength(1).maxLength(60),
				town: vine.string().trim().minLength(1).maxLength(60).nullable(),
			})
			.nullable(),
		boughtOn: vine.string().regex(/^\d{4}-\d{2}-\d{2}$/),
		total: vine.number().withoutDecimals().min(1).max(100_000_000).nullable(),
		lines: vine
			.array(
				vine.object({
					text: vine.string().trim().maxLength(200).nullable().optional(),
					name: vine.string().trim().minLength(1).maxLength(100),
					productId: vine.string().nullable().optional(),
					itemId: vine.string().nullable().optional(),
					category: vine.enum(INGREDIENT_CATEGORY_VALUES),
					state: vine.enum(INGREDIENT_STATE_VALUES),
					isFood: vine.boolean(),
					isStocked: vine.boolean(),
					amount: vine.object({
						quantity: vine.number().positive(),
						unit: vine.enum(INGREDIENT_UNIT_VALUES),
						container: vine.enum(CONTAINER_VALUES).nullable().optional(),
						size: vine.number().positive().nullable().optional(),
					}),
					price: vine.number().withoutDecimals().min(0).max(100_000_000).nullable(),
					expiresOn: vine
						.string()
						.regex(/^\d{4}-\d{2}-\d{2}$/)
						.nullable()
						.optional(),
				}),
			)
			.minLength(1)
			.maxLength(200),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly readings: ReceiptReadingRepository,
		private readonly shoppingItems: ShoppingItemRepository,
		private readonly trips: ShoppingTripRepository,
		private readonly settings: InventorySettingsRepository,
		private readonly purchases: PurchaseWriter,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof StoreReceipt.validator>): Promise<StoreReceiptResult> {
		const receipt = await StoreReceipt.validator.validate(input);
		const { householdId, readingId, shop, boughtOn } = receipt;
		const total = receipt.total ?? (receipt.lines.reduce((sum, { price }) => sum + (price ?? 0), 0) || null);
		const lines: ((typeof receipt.lines)[number] & { amount: Amount })[] = [];

		if (!validateExpiryDate(boughtOn).ok || boughtOn > today(actor.timeZone)) {
			return err({ type: 'invalid_purchase_date' });
		}

		for (const line of receipt.lines) {
			const amount = amountOf(line.amount);
			const date = line.expiresOn ? validateExpiryDate(line.expiresOn) : ok(null);

			if (!amount.ok) {
				return amount;
			}

			if (!date.ok) {
				return date;
			}

			lines.push({ ...line, amount: amount.value });
		}

		const isRecent = isRecentPurchase(boughtOn, today(actor.timeZone));

		return this.transactions.run(async (): Promise<StoreReceiptResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			const isStored = await this.trips.isRecorded(householdId, { shop, boughtOn, total });

			if (isStored) {
				return err({ type: 'receipt_already_stored' });
			}

			const isKnown = readingId === undefined || (await this.readings.clear(householdId, readingId));

			if (!isKnown) {
				return err({ type: 'receipt_not_found' });
			}

			const products = (await this.pantryProducts.execute(actor, householdId)) ?? [];
			const listed = await this.shoppingItems.listForHousehold(householdId);
			const items = [];
			const storedIds = new Set<string>();

			for (const line of lines) {
				const { text, name, state, isStocked, amount, price, expiresOn = null } = line;
				const product = products.find(({ id }) => id === line.productId);
				const { category, isFood } = filedLine(line, product);
				let ingredientId = product?.id ?? null;
				let isStillLow = false;

				const namesakes = itemsBoughtAs(listed, { ingredientId, name });
				const isBought = isStocked || isRecent;

				const bought = listed.filter((item) => isBought && (item.id === line.itemId || namesakes.includes(item)));

				await this.purchases.putInBasket(householdId, bought, amount);

				if (isStocked) {
					const purchase = { ingredientId, name, category, state, amount, expiresOn };
					const ingredient = await this.purchases.store(actor, householdId, purchase);
					ingredientId = ingredient.id;
					isStillLow = ingredient.isLow;
					storedIds.add(ingredient.id);
				}

				await this.purchases.takeOffList(householdId, bought, amount, isStillLow);
				items.push({ ingredientId, text: text || null, name: product?.name ?? name, category, isFood, amount, price });
			}

			const nonFood = items.filter(({ isFood }) => !isFood).reduce((sum, { price }) => sum + (price ?? 0), 0);
			const id = ShoppingTripIdentifier.generate();

			await this.trips.insert({
				id,
				householdId,
				boughtOn,
				payment: { shop, total, nonFoodTotal: total === null ? null : Math.min(nonFood, total) },
				items,
			});

			await this.settings.settle(householdId, defaultInventorySettings(actor.locale));

			const storedCount = storedIds.size;

			if (isRecent || storedCount > 0) {
				await StockChanged.dispatch(actor, householdId);
			}

			return ok({ tripId: id.toString(), storedCount });
		});
	}
}
