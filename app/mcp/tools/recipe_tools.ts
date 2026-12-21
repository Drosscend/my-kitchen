import app from '@adonisjs/core/services/app';
import vine from '@vinejs/vine';
import { operationInput, toolSchema, type McpToolbox } from '#app/mcp/toolbox';
import { AddRecipe } from '#recipes/actions/add_recipe';
import { DeleteRecipe } from '#recipes/actions/delete_recipe';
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
 * The document assistants send, under the rules of the recipe: `id` is the
 * ref a step mentions as "{id}", "{timer}" stands for the step's own timer.
 */
const recipeDocument = vine.object({
	...recipeSchema.getProperties(),
	ingredients: vine.array(vine.object({ id: ingredientRef, ...ingredientFields })),
	steps: vine.array(vine.object({ id: stepRef, ...stepFields })),
});

const recipeHints = {
	'recipe.baseServings': { description: 'Portions de base, 4 par défaut' },
	'recipe.ingredients.id': { description: 'Clé courte mentionnée dans les étapes comme {id}' },
	'recipe.ingredients.amount': { description: 'Quantité pour baseServings portions' },
	'recipe.steps.timerSeconds': { description: 'Durée du chrono de l’étape, en secondes' },
	'recipe.steps.content': {
		description: 'Texte de l’étape, avec {id} pour un ingrédient et {timer} pour son chrono',
	},
	'recipe.notes': { description: 'Notes libres, **gras** autorisé' },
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
	const [library, recipeQuery, addRecipe, updateRecipe, deleteRecipe] = await Promise.all([
		app.container.make(RecipeLibraryQuery),
		app.container.make(RecipeQuery),
		app.container.make(AddRecipe),
		app.container.make(UpdateRecipe),
		app.container.make(DeleteRecipe),
	]);

	const actor = toolbox.ctx.tokenOwner;

	toolbox.server.registerTool(
		'list_recipes',
		{
			title: 'Lister les recettes',
			description:
				'Liste les recettes de la bibliothèque du foyer : id, titre, description, nombre d’ingrédients et d’étapes. Leur contenu se lit avec get_recipe.',
			inputSchema: operationInput(vine.create({ householdId: vine.string() })),
			outputSchema: toolSchema(
				vine.create({
					recipes: vine.array(
						vine.object({
							id: vine.string(),
							title: vine.string(),
							description: vine.string().nullable(),
							ingredientCount: vine.number(),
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
						stepCount: recipe.stepCount,
					})),
				});
			}),
		),
	);

	toolbox.server.registerTool(
		'get_recipe',
		{
			title: 'Lire une recette',
			description:
				'Renvoie une recette complète : portions de base, ingrédients, étapes, chronos et notes. Son id vient de list_recipes.',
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
			title: 'Ajouter une recette',
			description:
				'Ajoute une recette à la bibliothèque du foyer. Il lui faut au moins un ingrédient ou une étape. Chaque id est unique parmi les ingrédients, et parmi les étapes. Une recette du même titre n’est pas remplacée : pour la changer, utiliser update_recipe.',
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
			title: 'Remplacer une recette',
			description:
				'Remplace entièrement une recette existante par le document fourni. Un champ facultatif absent est effacé, et baseServings revient à 4. Pour un changement partiel, lire la recette avec get_recipe et renvoyer le document complet. L’ancienne version n’est pas conservée.',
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
			title: 'Supprimer une recette',
			description:
				'Supprime définitivement une recette de la bibliothèque, pour tous les membres du foyer. Pour la corriger, utiliser update_recipe.',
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
}
