import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdLock } from '#households/services/household_lock';
import {
	CONTAINER_VALUES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import { findProduct } from '#inventory/domain/pantry_product';
import { ShoppingItem } from '#inventory/domain/shopping_item';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type RestoreShoppingItemResult = Result<{ item: ShoppingItem; isRestored: boolean }, HouseholdNotFoundError>;

/**
 * An item listed again in the meantime stays as it is, so undoing twice adds nothing.
 */
@inject()
export class RestoreShoppingItem {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		ingredientId: vine.string().nullable(),
		name: vine.string().trim().minLength(1).maxLength(100),
		wanted: vine
			.object({
				quantity: vine.number().positive(),
				unit: vine.enum(INGREDIENT_UNIT_VALUES),
				container: vine.enum(CONTAINER_VALUES).nullable(),
				size: vine.number().positive().nullable(),
			})
			.nullable(),
		taken: vine
			.object({
				quantity: vine.number().positive(),
				unit: vine.enum(INGREDIENT_UNIT_VALUES),
				container: vine.enum(CONTAINER_VALUES).nullable(),
				size: vine.number().positive().nullable(),
			})
			.nullable(),
		isAsked: vine.boolean(),
		category: vine.enum(INGREDIENT_CATEGORY_VALUES),
		state: vine.enum(INGREDIENT_STATE_VALUES),
		createdAt: vine.date({ formats: ['iso8601'] }),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly shoppingItems: ShoppingItemRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof RestoreShoppingItem.validator>,
	): Promise<RestoreShoppingItemResult> {
		const { householdId, ...removed } = await RestoreShoppingItem.validator.validate(input);

		return this.transactions.run(async (): Promise<RestoreShoppingItemResult> => {
			await this.household.acquire(householdId);
			const products = await this.pantryProducts.execute(actor, householdId);

			if (!products) {
				return err({ type: 'household_not_found' });
			}

			const product = products.find(({ id }) => id === removed.ingredientId);
			const item = ShoppingItem.restored(householdId, removed, product);
			const listed = await this.shoppingItems.listForHousehold(householdId);

			const twin =
				listed.find((other) => product !== undefined && other.ingredientId === product.id) ??
				findProduct(listed, item.name, item.state);

			if (twin?.isDeclined) {
				const broughtBack = twin.broughtBack(removed);
				await this.shoppingItems.update(broughtBack);

				return ok({ item: broughtBack, isRestored: true });
			}

			if (twin) {
				return ok({ item: twin, isRestored: false });
			}

			const onList = await this.shoppingItems.insertUnlessListed(item);

			return ok({ item: onList, isRestored: onList.id === item.id });
		});
	}
}
