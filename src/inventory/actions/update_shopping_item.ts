import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdLock } from '#households/services/household_lock';
import { amountOf, type InvalidPackError } from '#inventory/domain/amount';
import {
	CONTAINER_VALUES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import { findProduct } from '#inventory/domain/pantry_product';
import { findListed } from '#inventory/domain/shopping_item';
import { placesAfterRename, placesWith } from '#inventory/domain/shopping_place';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { ShoppingPlaceRepository } from '#inventory/repositories/shopping_place_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type {
	NameFromPantryError,
	NameFromRecipeError,
	ShoppingItem,
	ShoppingItemNotFoundError,
} from '#inventory/domain/shopping_item';
import type { InferInput } from '@vinejs/vine/types';

type UpdateShoppingItemResult = Result<
	ShoppingItem,
	HouseholdNotFoundError | ShoppingItemNotFoundError | InvalidPackError | NameFromPantryError | NameFromRecipeError
>;

/**
 * An item that takes the name of another one of the list leaves it its place: the other one is returned, as when it is
 * asked for again.
 */
@inject()
export class UpdateShoppingItem {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		id: vine.string(),
		name: vine.string().trim().minLength(1).maxLength(100).optional(),
		wanted: vine
			.object({
				quantity: vine.number().positive(),
				unit: vine.enum(INGREDIENT_UNIT_VALUES),
				container: vine.enum(CONTAINER_VALUES).nullable().optional(),
				size: vine.number().positive().nullable().optional(),
			})
			.nullable()
			.optional(),
		taken: vine
			.object({
				quantity: vine.number().positive(),
				unit: vine.enum(INGREDIENT_UNIT_VALUES),
				container: vine.enum(CONTAINER_VALUES).nullable().optional(),
				size: vine.number().positive().nullable().optional(),
			})
			.nullable()
			.optional(),
		category: vine.enum(INGREDIENT_CATEGORY_VALUES).optional(),
		state: vine.enum(INGREDIENT_STATE_VALUES).optional(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly shoppingItems: ShoppingItemRepository,
		private readonly shoppingPlaces: ShoppingPlaceRepository,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof UpdateShoppingItem.validator>,
	): Promise<UpdateShoppingItemResult> {
		const { householdId, id, name, ...changes } = await UpdateShoppingItem.validator.validate(input);
		const wanted = changes.wanted ? amountOf(changes.wanted) : ok(changes.wanted);
		const taken = changes.taken ? amountOf(changes.taken) : ok(changes.taken);

		if (!wanted.ok) {
			return wanted;
		}

		if (!taken.ok) {
			return taken;
		}

		return this.transactions.run(async (): Promise<UpdateShoppingItemResult> => {
			await this.household.acquire(householdId);
			const products = await this.pantryProducts.execute(actor, householdId);

			if (!products) {
				return err({ type: 'household_not_found' });
			}

			const listed = await this.shoppingItems.listForHousehold(householdId);
			const item = listed.find((candidate) => candidate.id === id);

			if (!item) {
				return err({ type: 'shopping_item_not_found' });
			}

			const amounts = { wanted: wanted.value, taken: taken.value };

			if (name === undefined || name === item.name) {
				return this.#save(item.with({ ...changes, ...amounts }));
			}

			if (item.renamingRefusal) {
				return err(item.renamingRefusal);
			}

			const product = findProduct(products, name, changes.state);
			const others = listed.filter((other) => other !== item);
			const twin = findListed(others, { productId: product?.id, name, state: changes.state });

			if (twin) {
				await this.shoppingItems.delete(householdId, [item.id]);

				return this.#save(twin.backToList(item.with(amounts).askedAmount));
			}

			const remembered = await this.shoppingPlaces.listForHousehold(householdId);
			const named = product ? item.linkedTo(product) : item.renamed(name, actor.locale, [...products, ...remembered]);
			const renamed = named.with({ ...changes, ...amounts });
			const places = placesAfterRename(placesWith(remembered, listed).places, item, renamed);

			if (places) {
				await this.shoppingPlaces.replace(householdId, places);
			}

			return this.#save(renamed);
		});
	}

	async #save(item: ShoppingItem) {
		await this.shoppingItems.update(item);

		return ok(item);
	}
}
