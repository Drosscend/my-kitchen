import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdLock } from '#households/services/household_lock';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { UpdateShoppingNeeds } from '#recipes/actions/update_shopping_needs';
import { RecipeRepository } from '#recipes/repositories/recipe_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { IngredientNotFoundError } from '#inventory/domain/ingredient';
import type { IngredientsChangedError, Recipe, RecipeNotFoundError } from '#recipes/domain/recipe';
import type { InferInput } from '@vinejs/vine/types';

type LinkRecipeIngredientsResult = Result<
	Recipe,
	HouseholdNotFoundError | RecipeNotFoundError | IngredientsChangedError | (IngredientNotFoundError & { id: string })
>;

/**
 * Says which product of the pantry each ingredient of a recipe stands for. An ingredient left out keeps its product.
 */
@inject()
export class LinkRecipeIngredients {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		recipeId: vine.string(),
		links: vine
			.array(vine.object({ ref: vine.string(), ingredientId: vine.string().nullable() }))
			.minLength(1)
			.distinct('ref'),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly recipes: RecipeRepository,
		private readonly updateShoppingNeeds: UpdateShoppingNeeds,
		private readonly transactions: TransactionManager,
	) {}

	async execute(
		actor: User,
		input: InferInput<typeof LinkRecipeIngredients.validator>,
	): Promise<LinkRecipeIngredientsResult> {
		const { householdId, recipeId, links } = await LinkRecipeIngredients.validator.validate(input);

		return this.transactions.run(async (): Promise<LinkRecipeIngredientsResult> => {
			await this.household.acquire(householdId);
			const products = await this.pantryProducts.execute(actor, householdId);

			if (!products) {
				return err({ type: 'household_not_found' });
			}

			const recipe = await this.recipes.lock(householdId, recipeId);

			if (!recipe) {
				return err({ type: 'recipe_not_found' });
			}

			const unknown = links.find(
				({ ingredientId }) => ingredientId !== null && !products.some(({ id }) => id === ingredientId),
			);

			if (unknown) {
				return err({ type: 'ingredient_not_found', id: unknown.ingredientId ?? '' });
			}

			const linked = recipe.withLinks(links);

			if (linked.ok) {
				await this.recipes.saveLinks(linked.value);
				await this.updateShoppingNeeds.execute(actor, { householdId: householdId.toString() });
			}

			return linked;
		});
	}
}
