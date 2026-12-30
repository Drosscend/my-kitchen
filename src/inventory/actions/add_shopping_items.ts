import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { isSameName } from '#core/text';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdLock } from '#households/services/household_lock';
import { addAmounts, amountOf, type InvalidPackError } from '#inventory/domain/amount';
import {
	CONTAINER_VALUES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import { findProduct, type PantryProduct } from '#inventory/domain/pantry_product';
import { ShoppingItem, type NewShoppingItem } from '#inventory/domain/shopping_item';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { ShoppingPlaceRepository } from '#inventory/repositories/shopping_place_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

interface ListedItems {
	added: ShoppingItem[];
	alreadyListed: ShoppingItem[];
}

export type AddShoppingItemsResult = Result<ListedItems, HouseholdNotFoundError | InvalidPackError>;

/**
 * An item already on the list keeps its quantity, if it has one, and leaves the basket. A product asked for twice at
 * once adds up.
 */
@inject()
export class AddShoppingItems {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		items: vine.array(
			vine.object({
				name: vine.string().trim().minLength(1).maxLength(100),
				amount: vine
					.object({
						quantity: vine.number().positive(),
						unit: vine.enum(INGREDIENT_UNIT_VALUES),
						container: vine.enum(CONTAINER_VALUES).nullable().optional(),
						size: vine.number().positive().nullable().optional(),
					})
					.optional(),
				category: vine.enum(INGREDIENT_CATEGORY_VALUES).optional(),
				state: vine.enum(INGREDIENT_STATE_VALUES).optional(),
			}),
		),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly shoppingItems: ShoppingItemRepository,
		private readonly shoppingPlaces: ShoppingPlaceRepository,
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

			const wanted: { product?: PantryProduct; request: NewShoppingItem }[] = [];

			for (const { amount, ...request } of items) {
				const asked = amount && amountOf(amount);

				if (asked && !asked.ok) {
					return asked;
				}

				const product = findProduct(products, request.name, request.state);

				const same = wanted.find((other) =>
					product
						? other.product === product
						: !other.product && other.request.state === request.state && isSameName(other.request.name, request.name),
				);

				if (same) {
					same.request.amount = addAmounts(same.request.amount, asked?.value);
				} else {
					wanted.push({ product, request: { ...request, amount: asked?.value } });
				}
			}

			const listed = await this.shoppingItems.listForHousehold(householdId);
			const places = await this.shoppingPlaces.listForHousehold(householdId);
			const added: ShoppingItem[] = [];
			const alreadyListed: ShoppingItem[] = [];

			for (const { product, request } of wanted) {
				const twin =
					listed.find((item) => item.ingredientId !== null && item.ingredientId === product?.id) ??
					findProduct(listed, request.name, request.state);

				if (twin) {
					const item = twin.backToList(request.amount);
					await this.shoppingItems.update(item);
					(twin.isDeclined ? added : alreadyListed).push(item);
					continue;
				}

				const item = product
					? ShoppingItem.forProduct(householdId, product, request.amount)
					: ShoppingItem.unlinked(householdId, request, actor.locale, [...products, ...places]);

				const onList = await this.shoppingItems.insertUnlessListed(item);
				listed.push(onList);
				(onList.id === item.id ? added : alreadyListed).push(onList);
			}

			return ok({ added, alreadyListed });
		});
	}
}
