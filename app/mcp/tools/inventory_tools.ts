import app from '@adonisjs/core/services/app';
import vine from '@vinejs/vine';
import { operationInput, toolSchema, type McpToolbox } from '#app/mcp/toolbox';
import { AddIngredientBatch } from '#inventory/actions/add_ingredient_batch';
import { AddIngredients } from '#inventory/actions/add_ingredients';
import { ConsumeIngredients } from '#inventory/actions/consume_ingredients';
import { RemoveIngredient } from '#inventory/actions/remove_ingredient';
import { UpdateIngredient } from '#inventory/actions/update_ingredient';
import { UpdateIngredientBatch } from '#inventory/actions/update_ingredient_batch';
import {
	canExpire,
	CONTAINER_VALUES,
	EXPIRY_KIND_VALUES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import { batchAmount } from '#inventory/domain/ingredient';
import { InventoryQuery } from '#inventory/queries/inventory_query';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { User } from '#identity/domain/user';
import type { Ingredient } from '#inventory/domain/ingredient';
import type { StockChange } from '#inventory/services/stock_writer';

export const stateHint = {
	description: 'fresh; frozen; dry: long-life, kept out of the fridge',
};

export const expiryKindHint = {
	description: 'use_by: a safety date; best_before: a quality date, still edible after it',
};

export const expiresOnHint = { format: 'date', description: 'Expiry date as YYYY-MM-DD' };

export const unitHint = { description: 'g and mL whenever the weight or the volume is known; piece otherwise' };

export const containerHint = {
	description:
		'What it comes in, null for loose. box: a tin or a cardboard box. roll: toilet paper, kitchen paper, foil; a pack of 12 rolls is 12 piece in rolls. Two jars of unknown size are 2 piece',
};

export const sizeHint = {
	description:
		'What one container holds, in the g or mL of quantity: two jars of 420 g are quantity 840, unit g, container jar, size 420',
};

const expiryStatus = vine.enum(['expired', 'soon', 'check', 'ok', 'none']).meta({
	description:
		'expired: past its use-by date; soon: expires soon; check: past its best-before date; ok; none: no date, or frozen',
});

const batchOutput = vine.object({
	id: vine.string(),
	quantity: vine.number(),
	unit: vine.enum(INGREDIENT_UNIT_VALUES),
	container: vine.enum(CONTAINER_VALUES).nullable().meta(containerHint),
	size: vine.number().nullable().meta(sizeHint),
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
	.meta({ description: 'Names of the ingredients this change put on the shopping list' });

function listedNames(changes: StockChange[]) {
	return changes.flatMap(({ listed }) => (listed ? [listed.name] : []));
}

const ingredientListOutput = vine.create({
	tracksExpiry: vine
		.boolean({ strict: true })
		.meta({ description: 'false: the household follows no expiry date, never ask for one' }),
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

/**
 * Once the household follows no date, or the product has none to follow, those said before stay out of the answers too.
 */
export async function describeIngredients(actor: User, householdId: HouseholdIdentifier, ingredients: Ingredient[]) {
	const inventorySettings = await app.container.make(InventorySettingsQuery);
	const settings = await inventorySettings.execute(actor, householdId);

	return ingredients.map((ingredient) => ({
		id: ingredient.id,
		name: ingredient.name,
		quantity: ingredient.quantity,
		unit: ingredient.unit,
		category: ingredient.category,
		state: ingredient.state,
		lowStockThreshold: ingredient.lowStockThreshold,
		batches: ingredient.batches.map((batch) => {
			const expiry = settings?.tracksExpiry && canExpire(ingredient.category) ? batch.expiry : null;

			return {
				id: batch.id,
				...batchAmount(batch, ingredient.unit),
				expiresOn: expiry?.on ?? null,
				expiryKind: expiry?.kind ?? null,
			};
		}),
	}));
}

export async function registerInventoryTools(toolbox: McpToolbox) {
	const [
		inventory,
		inventorySettings,
		addIngredients,
		updateIngredient,
		addIngredientBatch,
		updateIngredientBatch,
		consumeIngredients,
		removeIngredient,
	] = await Promise.all([
		app.container.make(InventoryQuery),
		app.container.make(InventorySettingsQuery),
		app.container.make(AddIngredients),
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
			title: toolbox.i18n.t('tools.list_ingredients'),
			description: `Lists the ingredients of the pantry with their quantity, their state (fresh, frozen or long-life), the low stock alerts and their batches, in the order to eat them. expiryStatus, expiresOn and daysLeft sum up the most urgent batch. Categories: ${toolbox.categoryHelp}`,
			inputSchema: operationInput(InventoryQuery.validator, {
				search: { description: 'Filters on the name, whatever its case and accents' },
				state: stateHint,
				lowStockOnly: { description: 'Keep only the ingredients low in stock' },
				expiringWithinDays: {
					description:
						'Keep only the ingredients, frozen ones aside, with a batch that expires within this number of days, expired ones included',
				},
			}),
			outputSchema: toolSchema(ingredientListOutput),
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const ingredients = await inventory.execute(actor, { ...input, householdId: householdId.toString() });
				const settings = await inventorySettings.execute(actor, householdId);

				if (!ingredients || !settings) {
					return toolbox.refusal({ type: 'household_not_found' });
				}

				return toolbox.result({
					tracksExpiry: settings.tracksExpiry,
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
							unit: batch.unit,
							container: batch.container,
							size: batch.size,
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
		'add_ingredients',
		{
			title: toolbox.i18n.t('tools.add_ingredients'),
			description: `Adds one or several ingredients to the pantry, all in a single call. If one is refused, none is added. An ingredient of the same name and state receives the quantity, in its batch of the same date and container or in a new one; if they cannot be counted together, another ingredient is created. What comes in is deducted from the shopping list. For an item of the shopping list, prefer store_purchases. Categories: ${toolbox.categoryHelp} Without state, the ingredient takes the usual state of its category. Without expiryKind, a date takes the usual kind of the product. A fresh product requires expiresOn: ask for the date, or pass null if it has none, unless tracksExpiry of list_ingredients is false.`,
			inputSchema: operationInput(AddIngredients.validator, {
				'ingredients': { minItems: 1 },
				'ingredients.quantity': { exclusiveMinimum: 0 },
				'ingredients.unit': unitHint,
				'ingredients.container': containerHint,
				'ingredients.size': sizeHint,
				'ingredients.state': stateHint,
				'ingredients.lowStockThreshold': {
					description: 'Low stock below this quantity, in the unit of the ingredient; 0: never',
				},
				'ingredients.expiresOn': expiresOnHint,
				'ingredients.expiryKind': expiryKindHint,
			}),
			outputSchema: toolSchema(vine.create({ ingredients: vine.array(ingredientOutput) })),
			annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await addIngredients.execute(actor, { ...input, householdId: householdId.toString() });

				if (!result.ok) {
					return toolbox.refusal(result.error);
				}

				return toolbox.result({ ingredients: await describeIngredients(actor, householdId, result.value) });
			}),
		),
	);

	toolbox.server.registerTool(
		'update_ingredient',
		{
			title: toolbox.i18n.t('tools.update_ingredient'),
			description:
				'Changes an ingredient: absolute quantity, unit, category, state, low stock threshold or name. A new unit converts the batches whose container has a size; otherwise give quantity too, or the number stays as it is. A decrease empties the batches that expire first, an increase joins the batch added last. To take out what was eaten, prefer consume_ingredients. An ingredient that falls to zero or below its threshold joins the shopping list.',
			inputSchema: operationInput(UpdateIngredient.validator, {
				state: stateHint,
				lowStockThreshold: { description: 'Low stock below this quantity, in the unit of the ingredient; 0: never' },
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

				if (!result.ok) {
					return toolbox.refusal(result.error);
				}

				const [ingredient] = await describeIngredients(actor, householdId, [result.value.ingredient]);

				return toolbox.result({ ingredient, addedToShoppingList: listedNames([result.value]) });
			}),
		),
	);

	toolbox.server.registerTool(
		'add_ingredient_batch',
		{
			title: toolbox.i18n.t('tools.add_ingredient_batch'),
			description:
				'Adds a batch to an existing ingredient, with its own expiry date, after shopping for instance. What comes in is deducted from the shopping list. For an item of the shopping list, prefer store_purchases. A batch of the same date and container joins the existing one. An ingredient counted in pieces moves to grams once every batch has a size. A fresh product requires expiresOn: ask for the date, or pass null if it has none, unless tracksExpiry of list_ingredients is false.',
			inputSchema: operationInput(AddIngredientBatch.validator, {
				quantity: { exclusiveMinimum: 0 },
				unit: { description: 'The unit of the ingredient when left out' },
				container: containerHint,
				size: sizeHint,
				expiresOn: expiresOnHint,
				expiryKind: expiryKindHint,
			}),
			outputSchema: toolSchema(vine.create({ ingredient: ingredientOutput })),
			annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await addIngredientBatch.execute(actor, { ...input, householdId: householdId.toString() });

				if (!result.ok) {
					return toolbox.refusal(result.error);
				}

				const [ingredient] = await describeIngredients(actor, householdId, [result.value]);

				return toolbox.result({ ingredient });
			}),
		),
	);

	toolbox.server.registerTool(
		'update_ingredient_batch',
		{
			title: toolbox.i18n.t('tools.update_ingredient_batch'),
			description:
				'Corrects the quantity, the container, its size, the expiry date or its kind on a batch. expiresOn set to null removes the date. The quantity stays positive: for what was eaten, use consume_ingredients. An ingredient that falls below its threshold joins the shopping list.',
			inputSchema: operationInput(UpdateIngredientBatch.validator, {
				quantity: { exclusiveMinimum: 0, description: 'In the unit of the batch, or in unit when it is given' },
				container: containerHint,
				size: sizeHint,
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

				if (!result.ok) {
					return toolbox.refusal(result.error);
				}

				const [ingredient] = await describeIngredients(actor, householdId, [result.value.ingredient]);

				return toolbox.result({ ingredient, addedToShoppingList: listedNames([result.value]) });
			}),
		),
	);

	toolbox.server.registerTool(
		'consume_ingredients',
		{
			title: toolbox.i18n.t('tools.consume_ingredients'),
			description:
				'Takes out the quantities used of one or several ingredients, after a recipe for instance, emptying first the batches that expire first. Quantities never fall below zero. An ingredient that falls to zero or below its threshold joins the shopping list.',
			inputSchema: operationInput(ConsumeIngredients.validator, {
				'items.quantity': { description: 'Quantity eaten, in the unit of the ingredient' },
			}),
			outputSchema: toolSchema(vine.create({ ingredients: vine.array(ingredientOutput), addedToShoppingList })),
			annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await consumeIngredients.execute(actor, { ...input, householdId: householdId.toString() });

				if (!result.ok) {
					return toolbox.refusal(result.error);
				}

				const consumed = result.value.map(({ ingredient }) => ingredient);

				return toolbox.result({
					ingredients: await describeIngredients(actor, householdId, consumed),
					addedToShoppingList: listedNames(result.value),
				});
			}),
		),
	);

	toolbox.server.registerTool(
		'remove_ingredient',
		{
			title: toolbox.i18n.t('tools.remove_ingredient'),
			description:
				'Deletes an ingredient from the pantry for good, with all its batches and its threshold. Its item, if any, stays on the shopping list. For an ingredient eaten or used up, use consume_ingredients, which keeps it at zero and puts it on the shopping list.',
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
