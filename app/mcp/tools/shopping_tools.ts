import app from '@adonisjs/core/services/app';
import vine from '@vinejs/vine';
import { operationInput, toolSchema, type McpToolbox } from '#app/mcp/toolbox';
import {
	containerHint,
	expiresOnHint,
	expiryKindHint,
	ingredientOutput,
	sizeHint,
	stateHint,
	toOutput,
	unitHint,
} from '#app/mcp/tools/inventory_tools';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import { RemoveShoppingItems } from '#inventory/actions/remove_shopping_items';
import { StorePurchases } from '#inventory/actions/store_purchases';
import { UpdateShoppingItem } from '#inventory/actions/update_shopping_item';
import {
	CONTAINER_VALUES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import type { ShoppingItem } from '#inventory/domain/shopping_item';
import type { ShoppingItemView } from '#inventory/queries/shopping_list_query';

const itemOutput = vine.object({
	id: vine.string(),
	ingredientId: vine
		.string()
		.nullable()
		.meta({ description: 'The ingredient of the pantry to buy again, null if it is not in there yet' }),
	name: vine.string(),
	quantity: vine.number(),
	unit: vine.enum(INGREDIENT_UNIT_VALUES),
	container: vine.enum(CONTAINER_VALUES).nullable().meta(containerHint),
	size: vine.number().nullable().meta(sizeHint),
	category: vine.enum(INGREDIENT_CATEGORY_VALUES),
	state: vine.enum(INGREDIENT_STATE_VALUES).meta(stateHint),
	isInBasket: vine.boolean({ strict: true }).meta({ description: 'Already picked in the shop, not stored yet' }),
});

function toItemOutput(item: ShoppingItem | ShoppingItemView) {
	return {
		id: item.id,
		ingredientId: item.ingredientId,
		name: item.name,
		quantity: item.quantity,
		unit: item.unit,
		container: item.container,
		size: item.size,
		category: item.category,
		state: item.state,
		isInBasket: item.isInBasket,
	};
}

export async function registerShoppingTools(toolbox: McpToolbox) {
	const [shoppingList, addShoppingItems, updateShoppingItem, removeShoppingItems, storePurchases] = await Promise.all([
		app.container.make(ShoppingListQuery),
		app.container.make(AddShoppingItems),
		app.container.make(UpdateShoppingItem),
		app.container.make(RemoveShoppingItems),
		app.container.make(StorePurchases),
	]);

	const actor = toolbox.ctx.tokenOwner;

	toolbox.server.registerTool(
		'list_shopping_items',
		{
			title: toolbox.i18n.t('tools.list_shopping_items'),
			description:
				'Lists the items of the shopping list, aisle by aisle, including those already in the basket. An ingredient that runs out or falls below its threshold joins it on its own.',
			inputSchema: operationInput(vine.create({ householdId: vine.string() })),
			outputSchema: toolSchema(
				vine.create({ items: vine.array(vine.object({ ...itemOutput.getProperties(), aisle: vine.string() })) }),
			),
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		toolbox.guard(async ({ household }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const items = await shoppingList.execute(actor, householdId);

				if (!items) {
					return toolbox.refusal({ type: 'household_not_found' });
				}

				return toolbox.result({
					items: items.map((item) => ({
						...toItemOutput(item),
						aisle: toolbox.i18n.t(`catalog.aisles.${item.aisle}`),
					})),
				});
			}),
		),
	);

	toolbox.server.registerTool(
		'add_shopping_items',
		{
			title: toolbox.i18n.t('tools.add_shopping_items'),
			description: `Adds items to the shopping list. A name the pantry knows takes its category; without amount, or if its unit is not the one of the pantry, it takes the usual quantity, the one bought last when it is known. An item already on the list is not added twice: it keeps its quantity and leaves the basket if it was in it. For a recipe, first compare with list_ingredients and add only what is missing. Categories: ${toolbox.categoryHelp}.`,
			inputSchema: operationInput(AddShoppingItems.validator, {
				'items': { minItems: 1 },
				'items.amount': { description: 'Quantity to buy, not the one of the recipe when that is smaller' },
				'items.amount.quantity': { exclusiveMinimum: 0 },
				'items.amount.unit': unitHint,
				'items.amount.container': containerHint,
				'items.amount.size': sizeHint,
				'items.state': stateHint,
			}),
			outputSchema: toolSchema(vine.create({ added: vine.array(itemOutput), alreadyListed: vine.array(itemOutput) })),
			annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await addShoppingItems.execute(actor, { ...input, householdId: householdId.toString() });

				return result.ok
					? toolbox.result({
							added: result.value.added.map(toItemOutput),
							alreadyListed: result.value.alreadyListed.map(toItemOutput),
						})
					: toolbox.refusal(result.error);
			}),
		),
	);

	toolbox.server.registerTool(
		'update_shopping_item',
		{
			title: toolbox.i18n.t('tools.update_shopping_item'),
			description:
				'Changes the quantity, unit, container, size, category or state of an item, or puts it in the basket and takes it out. The category and state of an item tied to an ingredient (ingredientId) come from the pantry and do not change here.',
			inputSchema: operationInput(
				vine.create({
					...UpdateShoppingItem.validator.schema.getProperties(),
					isInBasket: vine.boolean({ strict: true }).optional(),
				}),
				{
					quantity: { exclusiveMinimum: 0 },
					unit: unitHint,
					container: containerHint,
					size: sizeHint,
					state: stateHint,
				},
			),
			outputSchema: toolSchema(vine.create({ item: itemOutput })),
			annotations: {
				readOnlyHint: false,
				destructiveHint: false,
				idempotentHint: true,
				openWorldHint: false,
			},
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await updateShoppingItem.execute(actor, { ...input, householdId: householdId.toString() });

				return result.ok ? toolbox.result({ item: toItemOutput(result.value) }) : toolbox.refusal(result.error);
			}),
		),
	);

	toolbox.server.registerTool(
		'remove_shopping_items',
		{
			title: toolbox.i18n.t('tools.remove_shopping_items'),
			description: 'Takes items off the list without storing them. For what was just bought, use store_purchases.',
			inputSchema: operationInput(RemoveShoppingItems.validator),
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
				const result = await removeShoppingItems.execute(actor, { ...input, householdId: householdId.toString() });

				return result.ok ? toolbox.result({ removed: true }) : toolbox.refusal(result.error);
			}),
		),
	);

	toolbox.server.registerTool(
		'store_purchases',
		{
			title: toolbox.i18n.t('tools.store_purchases'),
			description:
				'Stores the items bought in the pantry and takes them off the list, at once. quantity, unit, container and size replace those of the list if the purchase differs. A fresh product requires expiresOn: ask for the date, or pass null if it has none.',
			inputSchema: operationInput(vine.create(StorePurchases.validator.schema.omit(['discarded'])), {
				'purchases': { minItems: 1 },
				'purchases.id': { description: 'The id of the item in the shopping list' },
				'purchases.quantity': { exclusiveMinimum: 0 },
				'purchases.unit': unitHint,
				'purchases.container': containerHint,
				'purchases.size': sizeHint,
				'purchases.expiresOn': expiresOnHint,
				'purchases.expiryKind': expiryKindHint,
			}),
			outputSchema: toolSchema(vine.create({ ingredients: vine.array(ingredientOutput) })),
			annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
		},
		toolbox.guard(async ({ household, purchases }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await storePurchases.execute(actor, { purchases, householdId: householdId.toString() });

				return result.ok ? toolbox.result({ ingredients: result.value.map(toOutput) }) : toolbox.refusal(result.error);
			}),
		),
	);
}
