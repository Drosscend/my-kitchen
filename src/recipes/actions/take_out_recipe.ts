import { inject } from '@adonisjs/core';
import vine from '@vinejs/vine';
import { err, ok, type Result } from '#core/result';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { HouseholdLock } from '#households/services/household_lock';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { ConsumeIngredients } from '#inventory/actions/consume_ingredients';
import { amountOf, type InvalidPackError } from '#inventory/domain/amount';
import { CONTAINER_VALUES, INGREDIENT_UNIT_VALUES } from '#inventory/domain/catalog';
import { validateExpiryDate, type InvalidExpiryDateError } from '#inventory/domain/expiry';
import { quantityInUnit } from '#inventory/domain/ingredient';
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query';
import { UpdateShoppingNeeds } from '#recipes/actions/update_shopping_needs';
import { RecipeRepository } from '#recipes/repositories/recipe_repository';
import { TransactionManager } from '#shared/services/transaction_manager';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { User } from '#identity/domain/user';
import type { IncompatibleUnitError, IngredientNotFoundError } from '#inventory/domain/ingredient';
import type { StockChange } from '#inventory/services/stock_writer';
import type { IngredientsChangedError, RecipeNotFoundError } from '#recipes/domain/recipe';
import type { InferInput } from '@vinejs/vine/types';

export type TakeOutRecipeResult = Result<
	{ taken: StockChange[]; storedBoxes: number },
	| HouseholdNotFoundError
	| RecipeNotFoundError
	| IngredientsChangedError
	| InvalidPackError
	| InvalidExpiryDateError
	| (IncompatibleUnitError & { name: string })
	| (IngredientNotFoundError & { id: string })
>;

/**
 * The recipe is cooked: what it used leaves the pantry, the portions kept for later may join it, and it is no longer planned. What is taken out
 * confirms the product of each ingredient for the next time.
 */
@inject()
export class TakeOutRecipe {
	static readonly validator = vine.create({
		householdId: vine.string().transform((id) => HouseholdIdentifier.fromString(id)),
		recipeId: vine.string(),
		used: vine
			.array(
				vine.object({
					ref: vine.string(),
					ingredientId: vine.string(),
					quantity: vine.number().positive(),
					unit: vine.enum(INGREDIENT_UNIT_VALUES),
					container: vine.enum(CONTAINER_VALUES).nullable().optional(),
					size: vine.number().positive().nullable().optional(),
				}),
			)
			.distinct('ref'),
		boxes: vine
			.array(
				vine.object({
					count: vine.number().withoutDecimals().min(1).max(100),
					state: vine.enum(['fresh', 'frozen']),
					expiresOn: vine
						.string()
						.regex(/^\d{4}-\d{2}-\d{2}$/)
						.nullable(),
				}),
			)
			.distinct('state')
			.optional(),
	});

	constructor(
		private readonly household: HouseholdLock,
		private readonly pantryProducts: PantryProductsQuery,
		private readonly recipes: RecipeRepository,
		private readonly consumeIngredients: ConsumeIngredients,
		private readonly addIngredient: AddIngredient,
		private readonly updateShoppingNeeds: UpdateShoppingNeeds,
		private readonly transactions: TransactionManager,
	) {}

	async execute(actor: User, input: InferInput<typeof TakeOutRecipe.validator>): Promise<TakeOutRecipeResult> {
		const { householdId, recipeId, used, boxes = [] } = await TakeOutRecipe.validator.validate(input);

		for (const { expiresOn } of boxes) {
			const date = expiresOn ? validateExpiryDate(expiresOn) : ok(null);

			if (!date.ok) {
				return date;
			}
		}

		return this.transactions.run(async (): Promise<TakeOutRecipeResult> => {
			await this.household.acquire(householdId);
			const products = await this.pantryProducts.execute(actor, householdId);

			if (!products) {
				return err({ type: 'household_not_found' });
			}

			const recipe = await this.recipes.lock(householdId, recipeId);

			if (!recipe) {
				return err({ type: 'recipe_not_found' });
			}

			const items: { id: string; quantity: number }[] = [];

			for (const line of used) {
				const product = products.find(({ id }) => id === line.ingredientId);
				const amount = amountOf(line);

				if (!product) {
					return err({ type: 'ingredient_not_found', id: line.ingredientId });
				}

				if (!amount.ok) {
					return amount;
				}

				const quantity = quantityInUnit(amount.value, product.unit, product.lastPack);

				if (quantity === null) {
					return err({ type: 'incompatible_unit', name: product.name });
				}

				items.push({ id: product.id, quantity });
			}

			const linked = recipe.withLinks(used.map(({ ref, ingredientId }) => ({ ref, ingredientId })));

			if (!linked.ok) {
				return linked;
			}

			await this.recipes.saveLinks(linked.value);
			await this.recipes.savePlan(householdId, recipeId, null);

			const consumed =
				items.length > 0
					? await this.consumeIngredients.execute(actor, { householdId: householdId.toString(), items })
					: ok([]);

			if (!consumed.ok) {
				throw new Error(`Cannot take out the validated ingredients: ${consumed.error.type}`);
			}

			for (const { count, state, expiresOn } of boxes) {
				const stored = await this.addIngredient.execute(actor, {
					householdId: householdId.toString(),
					name: recipe.title.slice(0, 100),
					quantity: count,
					unit: 'piece',
					container: 'box',
					category: 'meals',
					state,
					expiresOn,
				});

				if (!stored.ok) {
					throw new Error(`Cannot store the validated boxes: ${stored.error.type}`);
				}
			}

			await this.updateShoppingNeeds.execute(actor, { householdId: householdId.toString() });

			return ok({ taken: consumed.value, storedBoxes: boxes.reduce((total, { count }) => total + count, 0) });
		});
	}
}
