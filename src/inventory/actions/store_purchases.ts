import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdRoleQuery } from '#households/queries/household_role_query';
import { HouseholdLock } from '#households/services/household_lock';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { AddIngredientBatch } from '#inventory/actions/add_ingredient_batch';
import { EXPIRY_KIND_VALUES, INGREDIENT_CATEGORY_VALUES, INGREDIENT_UNIT_VALUES } from '#inventory/domain/catalog';
import { validateExpiryDate, type InvalidExpiryDateError } from '#inventory/domain/expiry';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { ExpiryKind } from '#inventory/domain/catalog';
import type { Ingredient } from '#inventory/domain/ingredient';
import type {
	InvalidShoppingItemError,
	ShoppingItem,
	ShoppingItemNotFoundError,
} from '#inventory/domain/shopping_item';
import type { InferInput } from '@vinejs/vine/types';

interface MissingExpiryDateError {
	type: 'missing_expiry_date';
	name: string;
}

type StorePurchasesResult = Result<
	Ingredient[],
	| HouseholdNotFoundError
	| ShoppingItemNotFoundError
	| InvalidShoppingItemError
	| MissingExpiryDateError
	| InvalidExpiryDateError
>;

interface Purchase {
	item: ShoppingItem;
	expiresOn: string | null;
	expiryKind?: ExpiryKind;
}

/**
 * Puts what was bought on the shelves, in one go: each purchase becomes a
 * batch of its ingredient, or a new ingredient, and leaves the list with
 * the discarded ones, the items of the basket left behind.
 */
@inject()
export class StorePurchases {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		purchases: vine
			.array(
				vine.object({
					id: vine.string(),
					quantity: vine.number().positive().optional(),
					unit: vine.enum(INGREDIENT_UNIT_VALUES).optional(),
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
		private readonly addIngredient: AddIngredient,
		private readonly addIngredientBatch: AddIngredientBatch,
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

			for (const { id, expiresOn, expiryKind, ...changes } of purchases) {
				const item = listed.find((candidate) => candidate.id === id)?.with(changes);

				if (!item) {
					return err({ type: 'shopping_item_not_found' });
				}

				if (!item.ok) {
					return item;
				}

				if (item.value.state === 'fresh' && expiresOn === undefined) {
					return err({ type: 'missing_expiry_date', name: item.value.name });
				}

				const date = expiresOn ? validateExpiryDate(expiresOn) : ok(null);

				if (!date.ok) {
					return date;
				}

				bought.push({ item: item.value, expiresOn: date.value, expiryKind });
			}

			const stored: Ingredient[] = [];

			for (const purchase of bought) {
				const ingredient = await this.#store(actor, purchase);
				stored.push(ingredient);
			}

			await this.shoppingItems.delete(householdId, [...bought.map(({ item }) => item.id), ...discarded]);

			return ok(stored);
		});
	}

	/**
	 * A linked item is counted in the unit of its ingredient; any other one
	 * may match a product the pantry gained since it was listed.
	 */
	async #store(actor: User, { item, expiresOn, expiryKind }: Purchase) {
		const batch = { householdId: item.householdId.toString(), quantity: item.quantity, expiresOn, expiryKind };

		const result = item.ingredientId
			? await this.addIngredientBatch.execute(actor, { ...batch, id: item.ingredientId })
			: await this.addIngredient.execute(actor, {
					...batch,
					name: item.name,
					unit: item.unit,
					category: item.category,
					state: item.state,
				});

		if (!result.ok) {
			throw new Error(`Cannot store the validated purchase ${item.id}: ${result.error.type}`);
		}

		return result.value;
	}
}
