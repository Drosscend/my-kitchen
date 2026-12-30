import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdLock } from '#households/services/household_lock';
import { UpdateNeeds } from '#inventory/actions/update_needs';
import { productMatcher } from '#inventory/domain/product_match';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { matchPantry, missingProducts } from '#recipes/domain/recipe_pantry';
import { RecipeRepository } from '#recipes/repositories/recipe_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { InferInput } from '@vinejs/vine/types';

/**
 * Whatever changes the planned recipes or the stock comes here: the list then holds what they lack together.
 */
@inject()
export class UpdateShoppingNeeds {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly recipes: RecipeRepository,
		private readonly updateNeeds: UpdateNeeds,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof UpdateShoppingNeeds.validator>,
	): Promise<Result<void, HouseholdNotFoundError>> {
		const { householdId } = await UpdateShoppingNeeds.validator.validate(input);

		return this.transactions.run(async (): Promise<Result<void, HouseholdNotFoundError>> => {
			await this.household.acquire(householdId);
			const products = await this.pantryProducts.execute(actor, householdId);

			if (!products) {
				return err({ type: 'household_not_found' });
			}

			const ingredients = await this.recipes.plannedIngredients(householdId);
			const missing = missingProducts(matchPantry(ingredients, productMatcher(products)));

			const updated = await this.updateNeeds.execute(actor, {
				householdId: householdId.toString(),
				needs: missing.map(({ product, name, amount }) => ({
					ingredientId: product?.id ?? null,
					name,
					amount: amount && { quantity: amount.quantity, unit: amount.unit, container: amount.container },
				})),
			});

			if (!updated.ok) {
				throw new Error(`Cannot list what the planned recipes lack: ${updated.error.type}`);
			}

			return ok(undefined);
		});
	}
}
