import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdLock } from '#households/services/household_lock';
import { INGREDIENT_CATEGORY_VALUES, INGREDIENT_STATE_VALUES, INGREDIENT_UNIT_VALUES } from '#inventory/domain/catalog';
import { findProduct } from '#inventory/domain/pantry_product';
import { ShoppingItem } from '#inventory/domain/shopping_item';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

interface ListedItems {
	added: ShoppingItem[];
	alreadyListed: ShoppingItem[];
}

export type AddShoppingItemsResult = Result<ListedItems, HouseholdNotFoundError>;

/**
 * A name the pantry knows restocks that ingredient. One already on the list
 * keeps its line and its quantity, and leaves the basket if it was there.
 */
@inject()
export class AddShoppingItems {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		items: vine.array(
			vine.object({
				name: vine.string().trim().minLength(1).maxLength(100),
				amount: vine.object({ quantity: vine.number().positive(), unit: vine.enum(INGREDIENT_UNIT_VALUES) }).optional(),
				category: vine.enum(INGREDIENT_CATEGORY_VALUES).optional(),
				state: vine.enum(INGREDIENT_STATE_VALUES).optional(),
			}),
		),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly shoppingItems: ShoppingItemRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof AddShoppingItems.validator>): Promise<AddShoppingItemsResult> {
		const { householdId, items } = await AddShoppingItems.validator.validate(input);

		return this.transactions.run(async (): Promise<AddShoppingItemsResult> => {
			await this.household.acquire(householdId);
			const products = await this.pantryProducts.execute(actor, householdId);

			if (!products) {
				return err({ type: 'household_not_found' });
			}

			const listed = await this.shoppingItems.listForHousehold(householdId);
			const added: ShoppingItem[] = [];
			const alreadyListed: ShoppingItem[] = [];

			for (const request of items) {
				const product = findProduct(products, request.name, request.state);

				const twin =
					listed.find((item) => item.ingredientId !== null && item.ingredientId === product?.id) ??
					findProduct(listed, request.name, request.state);

				if (twin) {
					const item = twin.backToList();
					await this.shoppingItems.update(item);
					alreadyListed.push(item);
					continue;
				}

				const item = product
					? ShoppingItem.forProduct(householdId, product, request.amount)
					: ShoppingItem.unlinked(householdId, request);

				await this.shoppingItems.insertUnlessListed(item);
				listed.push(item);
				added.push(item);
			}

			return ok({ added, alreadyListed });
		});
	}
}
