import app from '@adonisjs/core/services/app';
import vine from '@vinejs/vine';
import { operationInput, toolSchema, type McpToolbox } from '#app/mcp/toolbox';
import { AddRecipe } from '#recipes/actions/add_recipe';
import { DeleteRecipe } from '#recipes/actions/delete_recipe';
import { LinkRecipeIngredients } from '#recipes/actions/link_recipe_ingredients';
import { PlanRecipe } from '#recipes/actions/plan_recipe';
import { UpdateRecipe } from '#recipes/actions/update_recipe';
import {
	recipeIngredientSchema,
	recipeSchema,
	recipeStepSchema,
	type RecipeInput,
} from '#recipes/domain/recipe_schema';
import { RecipeLibraryQuery } from '#recipes/queries/recipe_library_query';
import { RecipeQuery } from '#recipes/queries/recipe_query';
import type { Recipe } from '#recipes/domain/recipe';
import type { RecipeView } from '#recipes/queries/recipe_query';
import type { Infer } from '@vinejs/vine/types';

const { ref: ingredientRef, ...ingredientFields } = recipeIngredientSchema.getProperties();
const { ref: stepRef, ...stepFields } = recipeStepSchema.getProperties();

/**
 * `id` is the ref a step mentions as "{id}", and "{timer}" stands for the timer of the step.
 */
const recipeDocument = vine.object({
	...recipeSchema.getProperties(),
	ingredients: vine.array(vine.object({ id: ingredientRef, ...ingredientFields })),
	steps: vine.array(vine.object({ id: stepRef, ...stepFields })),
});

const recipeHints = {
	'recipe.baseServings': { description: 'Base servings, 4 by default' },
	'recipe.ingredients.id': { description: 'Short key the steps mention as {id}' },
	'recipe.ingredients.amount': { description: 'Quantity for baseServings servings' },
	'recipe.steps.timerSeconds': { description: 'Length of the timer of the step, in seconds' },
	'recipe.steps.content': {
		description: 'Text of the step, with {id} for an ingredient and {timer} for its timer',
	},
	'recipe.notes': { description: 'Free notes, **bold** allowed' },
};

const addRecipeInput = vine.create({ householdId: vine.string(), recipe: recipeDocument });

const updateRecipeInput = vine.create({ householdId: vine.string(), id: vine.string(), recipe: recipeDocument });

const recipeOutput = vine.object({
	id: vine.string(),
	title: vine.string(),
	description: vine.string().nullable(),
	baseServings: vine.number(),
	notes: vine.string().nullable(),
	ingredients: vine.array(
		vine.object({
			id: vine.string(),
			name: vine.string(),
			amount: vine.number().nullable(),
			unit: vine.string().nullable(),
			ingredientId: vine
				.string()
				.nullable()
				.meta({ description: 'The product of the pantry a member confirmed for it, null if none' }),
		}),
	),
	steps: vine.array(
		vine.object({
			id: vine.string(),
			title: vine.string().nullable(),
			content: vine.string(),
			timerSeconds: vine.number().nullable(),
		}),
	),
});

export function toRecipeInput({ ingredients, steps, ...fields }: Infer<typeof recipeDocument>): RecipeInput {
	return {
		...fields,
		ingredients: ingredients.map(({ id, ...ingredient }) => ({ ref: id, ...ingredient })),
		steps: steps.map(({ id, ...step }) => ({ ref: id, ...step })),
	};
}

function toOutput(recipe: Recipe | RecipeView) {
	return {
		id: recipe.id,
		title: recipe.title,
		description: recipe.description,
		baseServings: recipe.baseServings,
		notes: recipe.notes,
		ingredients: recipe.ingredients.map((ingredient) => ({
			id: ingredient.ref,
			name: ingredient.name,
			amount: ingredient.amount,
			unit: ingredient.unit,
			ingredientId: ingredient.ingredientId,
		})),
		steps: recipe.steps.map((step) => ({
			id: step.ref,
			title: step.title,
			content: step.content,
			timerSeconds: step.timerSeconds,
		})),
	};
}

export async function registerRecipeTools(toolbox: McpToolbox) {
	const [library, recipeQuery, addRecipe, updateRecipe, deleteRecipe, linkRecipeIngredients, planRecipe] =
		await Promise.all([
			app.container.make(RecipeLibraryQuery),
			app.container.make(RecipeQuery),
			app.container.make(AddRecipe),
			app.container.make(UpdateRecipe),
			app.container.make(DeleteRecipe),
			app.container.make(LinkRecipeIngredients),
			app.container.make(PlanRecipe),
		]);

	const actor = toolbox.ctx.tokenOwner;

	toolbox.server.registerTool(
		'list_recipes',
		{
			title: toolbox.i18n.t('tools.list_recipes'),
			description:
				'Lists the recipes in the library of the household: id, title, description, number of ingredients, of products missing from the pantry and of steps. Their content is read with get_recipe.',
			inputSchema: operationInput(vine.create({ householdId: vine.string() })),
			outputSchema: toolSchema(
				vine.create({
					recipes: vine.array(
						vine.object({
							id: vine.string(),
							title: vine.string(),
							description: vine.string().nullable(),
							ingredientCount: vine.number(),
							missingCount: vine
								.number()
								.meta({ description: 'Products to buy before cooking it, 0 when all is in stock' }),
							isPlanned: vine.boolean().meta({ description: 'Whether the shopping list holds what it lacks' }),
							stepCount: vine.number(),
						}),
					),
				}),
			),
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		toolbox.guard(async ({ household }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const recipes = await library.execute(actor, householdId);

				if (!recipes) {
					return toolbox.refusal({ type: 'household_not_found' });
				}

				return toolbox.result({
					recipes: recipes.map((recipe) => ({
						id: recipe.id,
						title: recipe.title,
						description: recipe.description,
						ingredientCount: recipe.ingredientNames.length,
						missingCount: recipe.missingCount,
						isPlanned: recipe.isPlanned,
						stepCount: recipe.stepCount,
					})),
				});
			}),
		),
	);

	toolbox.server.registerTool(
		'get_recipe',
		{
			title: toolbox.i18n.t('tools.get_recipe'),
			description:
				'Returns a whole recipe: base servings, ingredients, steps, timers and notes. Its id comes from list_recipes.',
			inputSchema: operationInput(vine.create({ householdId: vine.string(), id: vine.string() })),
			outputSchema: toolSchema(vine.create({ recipe: recipeOutput })),
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		toolbox.guard(async ({ household, id }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const recipe = await recipeQuery.execute(actor, householdId, id);

				return recipe ? toolbox.result({ recipe: toOutput(recipe) }) : toolbox.refusal({ type: 'recipe_not_found' });
			}),
		),
	);

	toolbox.server.registerTool(
		'add_recipe',
		{
			title: toolbox.i18n.t('tools.add_recipe'),
			description:
				'Adds a recipe to the library of the household. It needs at least one ingredient or one step. Each id is unique among the ingredients, and among the steps. A recipe with the same title is not replaced: to change it, use update_recipe.',
			inputSchema: operationInput(addRecipeInput, recipeHints),
			outputSchema: toolSchema(vine.create({ recipe: recipeOutput })),
			annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const { recipe } = await addRecipeInput.validate({ ...input, householdId: householdId.toString() });

				const result = await addRecipe.execute(actor, {
					householdId: householdId.toString(),
					recipe: toRecipeInput(recipe),
				});

				return result.ok ? toolbox.result({ recipe: toOutput(result.value) }) : toolbox.refusal(result.error);
			}),
		),
	);

	toolbox.server.registerTool(
		'update_recipe',
		{
			title: toolbox.i18n.t('tools.update_recipe'),
			description:
				'Replaces a whole existing recipe with the given document. An optional field left out is cleared, and baseServings goes back to 4. For a partial change, read the recipe with get_recipe and send the whole document back. The former version is not kept.',
			inputSchema: operationInput(updateRecipeInput, recipeHints),
			outputSchema: toolSchema(vine.create({ recipe: recipeOutput })),
			annotations: {
				readOnlyHint: false,
				destructiveHint: true,
				idempotentHint: true,
				openWorldHint: false,
			},
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const { id, recipe } = await updateRecipeInput.validate({ ...input, householdId: householdId.toString() });

				const result = await updateRecipe.execute(actor, {
					householdId: householdId.toString(),
					id,
					recipe: toRecipeInput(recipe),
				});

				return result.ok ? toolbox.result({ recipe: toOutput(result.value) }) : toolbox.refusal(result.error);
			}),
		),
	);

	toolbox.server.registerTool(
		'delete_recipe',
		{
			title: toolbox.i18n.t('tools.delete_recipe'),
			description:
				'Deletes a recipe from the library for good, for every member of the household. To correct it, use update_recipe.',
			inputSchema: operationInput(DeleteRecipe.validator),
			outputSchema: toolSchema(vine.create({ deleted: vine.boolean({ strict: true }) })),
			annotations: {
				readOnlyHint: false,
				destructiveHint: true,
				idempotentHint: true,
				openWorldHint: false,
			},
		},
		toolbox.guard(async ({ household, id }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await deleteRecipe.execute(actor, { householdId: householdId.toString(), id });

				return result.ok ? toolbox.result({ deleted: true }) : toolbox.refusal(result.error);
			}),
		),
	);

	toolbox.server.registerTool(
		'plan_recipe',
		{
			title: toolbox.i18n.t('tools.plan_recipe'),
			description:
				'Says whether the household means to cook a recipe. What the planned recipes need together, minus the stock, joins the shopping list and follows the stock on its own. It has no day, and ends by itself when the ingredients are taken out from the app.',
			inputSchema: operationInput(PlanRecipe.validator, {
				recipeId: { description: 'The id of the recipe' },
				isPlanned: { description: 'false takes it, and what only it needed, off the shopping list' },
			}),
			outputSchema: toolSchema(vine.create({ isPlanned: vine.boolean() })),
			annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await planRecipe.execute(actor, { ...input, householdId: householdId.toString() });

				return result.ok ? toolbox.result({ isPlanned: input.isPlanned }) : toolbox.refusal(result.error);
			}),
		),
	);

	toolbox.server.registerTool(
		'link_recipe_ingredients',
		{
			title: toolbox.i18n.t('tools.link_recipe_ingredients'),
			description:
				'Says which product of the pantry each ingredient of a recipe stands for, so the recipe shows what is in stock. Link only what is surely the same product, and ask otherwise. An ingredient left out keeps its link; ingredientId null removes it. Once the recipe is cooked, take what it used out with consume_ingredients.',
			inputSchema: operationInput(LinkRecipeIngredients.validator, {
				'recipeId': { description: 'The id of the recipe' },
				'links': { minItems: 1 },
				'links.ref': { description: 'The id of the ingredient in the recipe' },
				'links.ingredientId': { description: 'The id of the product, from list_ingredients' },
			}),
			outputSchema: toolSchema(vine.create({ recipe: recipeOutput })),
			annotations: {
				readOnlyHint: false,
				destructiveHint: false,
				idempotentHint: true,
				openWorldHint: false,
			},
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await linkRecipeIngredients.execute(actor, { ...input, householdId: householdId.toString() });

				return result.ok ? toolbox.result({ recipe: toOutput(result.value) }) : toolbox.refusal(result.error);
			}),
		),
	);
}
