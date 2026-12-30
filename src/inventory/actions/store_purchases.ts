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
	EXPIRY_KIND_VALUES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import { validateExpiryDate, type InvalidExpiryDateError } from '#inventory/domain/expiry';
import { ShoppingTripIdentifier } from '#inventory/domain/shopping_trip_identifier';
import { StockChanged } from '#inventory/events/stock_changed';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { ShoppingTripRepository } from '#inventory/repositories/shopping_trip_repository';
import { PurchaseWriter } from '#inventory/services/purchase_writer';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { ExpiryKind } from '#inventory/domain/catalog';
import type { Ingredient } from '#inventory/domain/ingredient';
import type { MissingQuantityError, ShoppingItem, ShoppingItemNotFoundError } from '#inventory/domain/shopping_item';
import type { InferInput } from '@vinejs/vine/types';

interface StoredPurchases {
	ingredients: Ingredient[];
	/**
	 * Null when there was nothing to put away.
	 */
	tripId: string | null;
}

type StorePurchasesResult = Result<
	StoredPurchases,
	HouseholdNotFoundError | ShoppingItemNotFoundError | InvalidPackError | MissingQuantityError | InvalidExpiryDateError
>;

interface Purchase {
	item: ShoppingItem;
	amount: Amount;
	expiresOn: string | null;
	expiryKind?: ExpiryKind;
}

/**
 * A shop is put away in one go, and remembered: a fresh product without a date is stored without one.
 */
@inject()
export class StorePurchases {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		purchases: vine
			.array(
				vine.object({
					id: vine.string(),
					amount: vine
						.object({
							quantity: vine.number().positive(),
							unit: vine.enum(INGREDIENT_UNIT_VALUES),
							container: vine.enum(CONTAINER_VALUES).nullable().optional(),
							size: vine.number().positive().nullable().optional(),
						})
						.optional(),
					category: vine.enum(INGREDIENT_CATEGORY_VALUES).optional(),
					expiresOn: vine
						.string()
						.regex(/^\d{4}-\d{2}-\d{2}$/)
						.nullable()
						.optional(),
					expiryKind: vine.enum(EXPIRY_KIND_VALUES).optional(),
				}),
			)
			.distinct('id'),
		discarded: vine.array(vine.string()).optional(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly roles: HouseholdRoleQuery,
		private readonly shoppingItems: ShoppingItemRepository,
		private readonly trips: ShoppingTripRepository,
		private readonly purchases: PurchaseWriter,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof StorePurchases.validator>): Promise<StorePurchasesResult> {
		const { householdId, purchases, discarded = [] } = await StorePurchases.validator.validate(input);

		return this.transactions.run(async (): Promise<StorePurchasesResult> => {
			await this.household.acquire(householdId);
			const role = await this.roles.execute(actor, householdId);

			if (!role) {
				return err({ type: 'household_not_found' });
			}

			const listed = await this.shoppingItems.listForHousehold(householdId);
			const bought: Purchase[] = [];

			for (const { id, amount, category, expiresOn = null, expiryKind } of purchases) {
				const item = listed.find((candidate) => candidate.id === id)?.with({ category });

				if (!item) {
					return err({ type: 'shopping_item_not_found' });
				}

				const said = amount ? amountOf(amount) : ok(item.taken ?? item.wanted);

				if (!said.ok) {
					return said;
				}

				if (!said.value) {
					return err({ type: 'missing_quantity', name: item.name });
				}

				const date = expiresOn ? validateExpiryDate(expiresOn) : ok(null);

				if (!date.ok) {
					return date;
				}

				bought.push({ item, amount: said.value, expiresOn: date.value, expiryKind });
			}

			const left = listed.filter(({ id }) => discarded.includes(id));
			const stored: Ingredient[] = [];

			for (const purchase of bought) {
				const { item } = purchase;
				const { ingredientId, name, category, state } = item;

				const ingredient = await this.purchases.store(actor, householdId, {
					...purchase,
					ingredientId,
					name,
					category,
					state,
				});

				stored.push(ingredient);
			}

			await this.shoppingItems.delete(
				householdId,
				bought.map(({ item }) => item.id),
			);

			await this.shoppingItems.takeOff(householdId, left);
			const tripId = await this.#remember(actor, householdId, { bought, stored, left });

			await StockChanged.dispatch(actor, householdId);

			return ok({ ingredients: stored, tripId });
		});
	}

	async #remember(
		actor: User,
		householdId: HouseholdIdentifier,
		{ bought, stored, left }: { bought: Purchase[]; stored: Ingredient[]; left: ShoppingItem[] },
	) {
		if (bought.length + left.length === 0) {
			return null;
		}

		const id = ShoppingTripIdentifier.generate();

		await this.trips.insert({
			id,
			householdId,
			boughtOn: today(actor.timeZone),
			items: [
				...bought.map(({ item, amount }, index) => ({
					ingredientId: stored[index].id,
					name: item.name,
					category: item.category,
					isFood: true,
					amount,
					price: null,
				})),
				...left.map((item) => ({
					ingredientId: null,
					name: item.name,
					category: item.category,
					isFood: false,
					amount: item.taken ?? item.wanted,
					price: null,
				})),
			],
		});

		return id.toString();
	}
}
