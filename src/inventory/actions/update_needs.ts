import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdLock } from '#households/services/household_lock';
import { amountOf, type InvalidPackError } from '#inventory/domain/amount';
import { CONTAINER_VALUES, INGREDIENT_UNIT_VALUES } from '#inventory/domain/catalog';
import { findProduct } from '#inventory/domain/pantry_product';
import { ShoppingItem } from '#inventory/domain/shopping_item';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { ShoppingItemRepository } from '#inventory/repositories/shopping_item_repository';
import { ShoppingPlaceRepository } from '#inventory/repositories/shopping_place_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

type UpdateNeedsResult = Result<void, HouseholdNotFoundError | InvalidPackError>;

/**
 * Replaces all that the planned recipes lack. What nobody else asked for leaves the list with its need, unless it is in
 * the basket.
 */
@inject()
export class UpdateNeeds {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		needs: vine.array(
			vine.object({
				ingredientId: vine.string().nullable(),
				name: vine.string().trim().minLength(1).maxLength(100),
				amount: vine
					.object({
						quantity: vine.number().positive(),
						unit: vine.enum(INGREDIENT_UNIT_VALUES),
						container: vine.enum(CONTAINER_VALUES).nullable(),
					})
					.nullable(),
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

	async execute(actor: User, input: InferInput<typeof UpdateNeeds.validator>): Promise<UpdateNeedsResult> {
		const { householdId, needs } = await UpdateNeeds.validator.validate(input);

		return this.transactions.run(async (): Promise<UpdateNeedsResult> => {
			await this.household.acquire(householdId);
			const products = await this.pantryProducts.execute(actor, householdId);

			if (!products) {
				return err({ type: 'household_not_found' });
			}

			const listed = await this.shoppingItems.listForHousehold(householdId);
			const places = await this.shoppingPlaces.listForHousehold(householdId);
			const needed = new Set<string>();

			for (const { ingredientId, name, amount: said } of needs) {
				const amount = said ? amountOf(said) : ok(null);

				if (!amount.ok) {
					return amount;
				}

				const product = products.find(({ id }) => id === ingredientId);

				const item =
					listed.find((candidate) => product !== undefined && candidate.ingredientId === product.id) ??
					findProduct(listed, name, product?.state);

				if (item) {
					await this.shoppingItems.update(item.needing(amount.value));
					needed.add(item.id);
					continue;
				}

				const added = product
					? ShoppingItem.forProduct(householdId, product)
					: ShoppingItem.unlinked(householdId, { name }, actor.locale, [...products, ...places]);

				await this.shoppingItems.insertUnlessListed(added.neededOnly(amount.value));
			}

			for (const item of listed.filter(({ id, need }) => need !== null && !needed.has(id))) {
				await (item.isAsked || item.taken
					? this.shoppingItems.update(item.withoutNeed())
					: this.shoppingItems.delete(householdId, [item.id]));
			}

			return ok(undefined);
		});
	}
}
