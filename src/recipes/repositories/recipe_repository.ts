import { inject } from '@adonisjs/core';
import { createId } from '@paralleldrive/cuid2';
import { HouseholdIdentifier } from '#households/domain/household_identifier';
import { Recipe } from '#recipes/domain/recipe';
import { RecipeIdentifier } from '#recipes/domain/recipe_identifier';
import { TransactionManager } from '#shared/services/transaction_manager';

/**
 * A recipe spans three tables: the Action calling `insert` or `replace` owns the transaction that keeps them together.
 */
@inject()
export class RecipeRepository {
	constructor(private readonly transactions: TransactionManager) {}

	async insert(recipe: Recipe) {
		await this.transactions
			.currentDatabase()
			.insertInto('recipes')
			.values({
				id: recipe.id,
				household_id: recipe.householdId.toString(),
				title: recipe.title,
				description: recipe.description,
				base_servings: recipe.baseServings,
				notes: recipe.notes,
				created_at: recipe.createdAt,
				updated_at: recipe.updatedAt,
			})
			.execute();
		await this.#insertContent(recipe);
	}

	async replace(recipe: Recipe) {
		const database = this.transactions.currentDatabase();

		await database
			.updateTable('recipes')
			.set({
				title: recipe.title,
				description: recipe.description,
				base_servings: recipe.baseServings,
				notes: recipe.notes,
				updated_at: recipe.updatedAt,
			})
			.where('id', '=', recipe.id)
			.where('household_id', '=', recipe.householdId.toString())
			.execute();
		await database.deleteFrom('recipe_ingredients').where('recipe_id', '=', recipe.id).execute();
		await database.deleteFrom('recipe_steps').where('recipe_id', '=', recipe.id).execute();
		await this.#insertContent(recipe);
	}

	async lock(householdId: HouseholdIdentifier, id: string) {
		const database = this.transactions.currentDatabase();

		const record = await database
			.selectFrom('recipes')
			.selectAll()
			.where('household_id', '=', householdId.toString())
			.where('id', '=', id)
			.forNoKeyUpdate()
			.executeTakeFirst();

		if (!record) {
			return null;
		}

		const ingredients = await database
			.selectFrom('recipe_ingredients')
			.select(['ref', 'name', 'amount', 'unit', 'ingredient_id as ingredientId'])
			.where('recipe_id', '=', id)
			.orderBy('position')
			.execute();

		const steps = await database
			.selectFrom('recipe_steps')
			.select(['ref', 'title', 'content', 'timer_seconds as timerSeconds'])
			.where('recipe_id', '=', id)
			.orderBy('position')
			.execute();

		return Recipe.create({
			id: RecipeIdentifier.fromString(record.id),
			householdId: HouseholdIdentifier.fromString(record.household_id),
			title: record.title,
			description: record.description,
			baseServings: record.base_servings,
			notes: record.notes,
			ingredients,
			steps,
			createdAt: record.created_at,
			updatedAt: record.updated_at,
		});
	}

	async saveLinks(recipe: Recipe) {
		for (const { ref, ingredientId } of recipe.ingredients) {
			await this.transactions
				.currentDatabase()
				.updateTable('recipe_ingredients')
				.set({ ingredient_id: ingredientId })
				.where('recipe_id', '=', recipe.id)
				.where('ref', '=', ref)
				.execute();
		}
	}

	async savePlan(householdId: HouseholdIdentifier, id: string, plannedAt: Date | null) {
		const result = await this.transactions
			.currentDatabase()
			.updateTable('recipes')
			.set({ planned_at: plannedAt })
			.where('household_id', '=', householdId.toString())
			.where('id', '=', id)
			.executeTakeFirst();

		return result.numUpdatedRows > 0n;
	}

	async plannedIngredients(householdId: HouseholdIdentifier) {
		return this.transactions
			.currentDatabase()
			.selectFrom('recipe_ingredients')
			.innerJoin('recipes', 'recipes.id', 'recipe_ingredients.recipe_id')
			.select([
				'recipe_ingredients.ref',
				'recipe_ingredients.name',
				'recipe_ingredients.amount',
				'recipe_ingredients.unit',
				'recipe_ingredients.ingredient_id as ingredientId',
			])
			.where('recipes.household_id', '=', householdId.toString())
			.where('recipes.planned_at', 'is not', null)
			.orderBy('recipes.planned_at')
			.orderBy('recipe_ingredients.recipe_id')
			.orderBy('recipe_ingredients.position')
			.execute();
	}

	async delete(householdId: HouseholdIdentifier, id: string) {
		const result = await this.transactions
			.currentDatabase()
			.deleteFrom('recipes')
			.where('id', '=', id)
			.where('household_id', '=', householdId.toString())
			.executeTakeFirst();

		return result.numDeletedRows > 0n;
	}

	async #insertContent(recipe: Recipe) {
		const database = this.transactions.currentDatabase();

		if (recipe.ingredients.length > 0) {
			await database
				.insertInto('recipe_ingredients')
				.values(
					recipe.ingredients.map((ingredient, position) => ({
						id: createId(),
						recipe_id: recipe.id,
						position,
						ref: ingredient.ref,
						name: ingredient.name,
						amount: ingredient.amount,
						unit: ingredient.unit,
						ingredient_id: ingredient.ingredientId,
					})),
				)
				.execute();
		}

		if (recipe.steps.length > 0) {
			await database
				.insertInto('recipe_steps')
				.values(
					recipe.steps.map((step, position) => ({
						id: createId(),
						recipe_id: recipe.id,
						position,
						ref: step.ref,
						title: step.title,
						content: step.content,
						timer_seconds: step.timerSeconds,
					})),
				)
				.execute();
		}
	}
}
