import app from '@adonisjs/core/services/app';
import vine from '@vinejs/vine';
import { operationInput, toolSchema, type McpToolbox } from '#app/mcp/toolbox';
import { AddIngredient } from '#inventory/actions/add_ingredient';
import { AddIngredientBatch } from '#inventory/actions/add_ingredient_batch';
import { ConsumeIngredients } from '#inventory/actions/consume_ingredients';
import { RemoveIngredient } from '#inventory/actions/remove_ingredient';
import { UpdateIngredient } from '#inventory/actions/update_ingredient';
import { UpdateIngredientBatch } from '#inventory/actions/update_ingredient_batch';
import {
	EXPIRY_KIND_VALUES,
	INGREDIENT_CATEGORIES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import { InventoryQuery } from '#inventory/queries/inventory_query';
import type { Ingredient } from '#inventory/domain/ingredient';
import type { StockChange } from '#inventory/services/stock_writer';

export const stateHint = {
	description: 'fresh : frais ; frozen : congelé ; dry : longue conservation, hors du réfrigérateur',
};

export const expiryKindHint = {
	description: "use_by : DLC, à consommer jusqu'au ; best_before : DDM, de préférence avant",
};

export const expiresOnHint = { format: 'date', description: 'Date de péremption au format AAAA-MM-JJ' };

const expiryStatus = vine.enum(['expired', 'soon', 'check', 'ok', 'none']).meta({
	description:
		'expired : DLC dépassée ; soon : bientôt périmé ; check : DDM dépassée ; ok ; none : sans date ou congelé',
});

const batchOutput = vine.object({
	id: vine.string(),
	quantity: vine.number(),
	expiresOn: vine.string().nullable(),
	expiryKind: vine.enum(EXPIRY_KIND_VALUES).nullable().meta(expiryKindHint),
});

export const ingredientOutput = vine.object({
	id: vine.string(),
	name: vine.string(),
	quantity: vine.number(),
	unit: vine.enum(INGREDIENT_UNIT_VALUES),
	category: vine.enum(INGREDIENT_CATEGORY_VALUES),
	state: vine.enum(INGREDIENT_STATE_VALUES).meta(stateHint),
	lowStockThreshold: vine.number(),
	batches: vine.array(batchOutput),
});

const addedToShoppingList = vine
	.array(vine.string())
	.meta({ description: 'Noms des ingrédients que ce changement a mis sur la liste de courses' });

function listedNames(changes: StockChange[]) {
	return changes.flatMap(({ listed }) => (listed ? [listed.name] : []));
}

const ingredientListOutput = vine.create({
	ingredients: vine.array(
		vine.object({
			...ingredientOutput.getProperties(),
			isLowStock: vine.boolean({ strict: true }),
			isPerishable: vine.boolean({ strict: true }),
			expiryStatus,
			expiresOn: vine.string().nullable(),
			daysLeft: vine.number().nullable(),
			updatedAt: vine.string(),
			batches: vine.array(
				vine.object({ ...batchOutput.getProperties(), expiryStatus, daysLeft: vine.number().nullable() }),
			),
		}),
	),
});

export function toOutput(ingredient: Ingredient) {
	return {
		id: ingredient.id,
		name: ingredient.name,
		quantity: ingredient.quantity,
		unit: ingredient.unit,
		category: ingredient.category,
		state: ingredient.state,
		lowStockThreshold: ingredient.lowStockThreshold,
		batches: ingredient.batches.map((batch) => ({
			id: batch.id,
			quantity: batch.quantity,
			expiresOn: batch.expiry?.on ?? null,
			expiryKind: batch.expiry?.kind ?? null,
		})),
	};
}

export const categoryHelp = INGREDIENT_CATEGORY_VALUES.map(
	(value) => `${value} (${INGREDIENT_CATEGORIES[value].label})`,
).join(', ');

/**
 * The pantry as tools, every one scoped to a household of the token's owner.
 */
export async function registerInventoryTools(toolbox: McpToolbox) {
	const [
		inventory,
		addIngredient,
		updateIngredient,
		addIngredientBatch,
		updateIngredientBatch,
		consumeIngredients,
		removeIngredient,
	] = await Promise.all([
		app.container.make(InventoryQuery),
		app.container.make(AddIngredient),
		app.container.make(UpdateIngredient),
		app.container.make(AddIngredientBatch),
		app.container.make(UpdateIngredientBatch),
		app.container.make(ConsumeIngredients),
		app.container.make(RemoveIngredient),
	]);

	const actor = toolbox.ctx.tokenOwner;

	toolbox.server.registerTool(
		'list_ingredients',
		{
			title: 'Lister le garde-manger',
			description: `Liste les ingrédients du garde-manger avec leur quantité, leur état (frais, congelé ou longue conservation), les alertes de stock bas et leurs lots, dans l'ordre de consommation. expiryStatus, expiresOn et daysLeft résument le lot le plus urgent. Catégories : ${categoryHelp}.`,
			inputSchema: operationInput(InventoryQuery.validator, {
				search: { description: 'Filtre sur le nom, insensible à la casse et aux accents' },
				state: stateHint,
				lowStockOnly: { description: 'Ne garder que les ingrédients en stock bas' },
				expiringWithinDays: {
					description:
						'Ne garder que les ingrédients non congelés dont un lot périme dans ce nombre de jours, périmés compris',
				},
			}),
			outputSchema: toolSchema(ingredientListOutput),
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const ingredients = await inventory.execute(actor, { ...input, householdId: householdId.toString() });

				if (!ingredients) {
					return toolbox.refusal({ type: 'household_not_found' });
				}

				return toolbox.result({
					ingredients: ingredients.map((item) => ({
						id: item.id,
						name: item.name,
						quantity: item.quantity,
						unit: item.unit,
						category: item.category,
						state: item.state,
						lowStockThreshold: item.lowStockThreshold,
						isLowStock: item.isLowStock,
						isPerishable: item.isPerishable,
						expiryStatus: item.expiryStatus,
						expiresOn: item.expiresOn,
						daysLeft: item.daysLeft,
						updatedAt: item.updatedAt.toISOString(),
						batches: item.batches.map((batch) => ({
							id: batch.id,
							quantity: batch.quantity,
							expiresOn: batch.expiresOn,
							expiryKind: batch.expiryKind,
							expiryStatus: batch.expiryStatus,
							daysLeft: batch.daysLeft,
						})),
					})),
				});
			}),
		),
	);

	toolbox.server.registerTool(
		'add_ingredient',
		{
			title: 'Ajouter un ingrédient',
			description: `Ajoute un ingrédient au garde-manger. Un ingrédient du même nom et du même état reçoit la quantité, dans son lot de même date ou dans un nouveau ; si les unités ne se convertissent pas, un autre ingrédient est créé. Pour un article de la liste de courses, préférer store_purchases. Catégories : ${categoryHelp}. Un produit en boîte de conserve va dans canned, même un légume ou un poisson ; frais ou surgelé, il garde sa famille. Sans state, l'ingrédient prend l'état par défaut de sa catégorie. Sans expiryKind, une date prend le type habituel du produit. Un produit frais exige expiresOn : demander la date, ou passer null s'il n'en a pas.`,
			inputSchema: operationInput(AddIngredient.validator, {
				quantity: { exclusiveMinimum: 0 },
				state: stateHint,
				lowStockThreshold: { description: "Stock bas sous cette quantité, dans l'unité de l'ingrédient ; 0 : jamais" },
				expiresOn: expiresOnHint,
				expiryKind: expiryKindHint,
			}),
			outputSchema: toolSchema(vine.create({ ingredient: ingredientOutput })),
			annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await addIngredient.execute(actor, { ...input, householdId: householdId.toString() });

				return result.ok ? toolbox.result({ ingredient: toOutput(result.value) }) : toolbox.refusal(result.error);
			}),
		),
	);

	toolbox.server.registerTool(
		'update_ingredient',
		{
			title: 'Modifier un ingrédient',
			description:
				"Modifie un ingrédient : quantité absolue, unité, catégorie, état, seuil de stock bas ou nom. Une nouvelle unité convertit le stock ; si elle ne mesure pas la même chose, des grammes aux pièces par exemple, donner aussi quantity, sinon le nombre reste tel quel. Une baisse vide d'abord les lots qui périment le plus tôt, une hausse rejoint le dernier lot ajouté. Pour retirer ce qui a été consommé, préférer consume_ingredients. Un ingrédient qui tombe à zéro ou sous son seuil rejoint la liste de courses.",
			inputSchema: operationInput(UpdateIngredient.validator, {
				state: stateHint,
				lowStockThreshold: { description: "Stock bas sous cette quantité, dans l'unité de l'ingrédient ; 0 : jamais" },
			}),
			outputSchema: toolSchema(vine.create({ ingredient: ingredientOutput, addedToShoppingList })),
			annotations: {
				readOnlyHint: false,
				destructiveHint: true,
				idempotentHint: true,
				openWorldHint: false,
			},
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await updateIngredient.execute(actor, { ...input, householdId: householdId.toString() });

				return result.ok
					? toolbox.result({
							ingredient: toOutput(result.value.ingredient),
							addedToShoppingList: listedNames([result.value]),
						})
					: toolbox.refusal(result.error);
			}),
		),
	);

	toolbox.server.registerTool(
		'add_ingredient_batch',
		{
			title: 'Ajouter un lot',
			description:
				"Ajoute un lot à un ingrédient existant, avec sa propre date de péremption, par exemple après des courses. Pour un article de la liste de courses, préférer store_purchases. Un lot de même date rejoint celui qui existe. Un produit frais exige expiresOn : demander la date, ou passer null s'il n'en a pas.",
			inputSchema: operationInput(AddIngredientBatch.validator, {
				quantity: { exclusiveMinimum: 0, description: "Quantité du lot, dans l'unité de l'ingrédient" },
				expiresOn: expiresOnHint,
				expiryKind: expiryKindHint,
			}),
			outputSchema: toolSchema(vine.create({ ingredient: ingredientOutput })),
			annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await addIngredientBatch.execute(actor, { ...input, householdId: householdId.toString() });

				return result.ok ? toolbox.result({ ingredient: toOutput(result.value) }) : toolbox.refusal(result.error);
			}),
		),
	);

	toolbox.server.registerTool(
		'update_ingredient_batch',
		{
			title: 'Modifier un lot',
			description:
				'Corrige la quantité, la date de péremption ou son type sur un lot. expiresOn à null retire la date. La quantité reste positive : pour ce qui a été consommé, utiliser consume_ingredients. Un ingrédient qui passe sous son seuil rejoint la liste de courses.',
			inputSchema: operationInput(UpdateIngredientBatch.validator, {
				quantity: { exclusiveMinimum: 0 },
				expiresOn: expiresOnHint,
				expiryKind: expiryKindHint,
			}),
			outputSchema: toolSchema(vine.create({ ingredient: ingredientOutput, addedToShoppingList })),
			annotations: {
				readOnlyHint: false,
				destructiveHint: true,
				idempotentHint: true,
				openWorldHint: false,
			},
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await updateIngredientBatch.execute(actor, { ...input, householdId: householdId.toString() });

				return result.ok
					? toolbox.result({
							ingredient: toOutput(result.value.ingredient),
							addedToShoppingList: listedNames([result.value]),
						})
					: toolbox.refusal(result.error);
			}),
		),
	);

	toolbox.server.registerTool(
		'consume_ingredients',
		{
			title: 'Consommer des ingrédients',
			description:
				"Retire les quantités utilisées d'un ou plusieurs ingrédients, par exemple après une recette, en vidant d'abord les lots qui périment le plus tôt. Les quantités ne descendent jamais sous zéro. Un ingrédient qui tombe à zéro ou sous son seuil rejoint la liste de courses.",
			inputSchema: operationInput(ConsumeIngredients.validator, {
				'items.quantity': { description: "Quantité consommée, dans l'unité de l'ingrédient" },
			}),
			outputSchema: toolSchema(vine.create({ ingredients: vine.array(ingredientOutput), addedToShoppingList })),
			annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await consumeIngredients.execute(actor, { ...input, householdId: householdId.toString() });

				return result.ok
					? toolbox.result({
							ingredients: result.value.map(({ ingredient }) => toOutput(ingredient)),
							addedToShoppingList: listedNames(result.value),
						})
					: toolbox.refusal(result.error);
			}),
		),
	);

	toolbox.server.registerTool(
		'remove_ingredient',
		{
			title: 'Retirer un ingrédient',
			description:
				'Supprime définitivement un ingrédient du garde-manger, avec tous ses lots et son seuil. Son article éventuel reste sur la liste de courses. Pour un ingrédient consommé ou épuisé, utiliser consume_ingredients, qui le garde à zéro et le met sur la liste de courses.',
			inputSchema: operationInput(RemoveIngredient.validator),
			outputSchema: toolSchema(vine.create({ removed: vine.boolean({ strict: true }) })),
			annotations: {
				readOnlyHint: false,
				destructiveHint: true,
				idempotentHint: true,
				openWorldHint: false,
			},
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await removeIngredient.execute(actor, { ...input, householdId: householdId.toString() });

				return result.ok ? toolbox.result({ removed: true }) : toolbox.refusal(result.error);
			}),
		),
	);
}
