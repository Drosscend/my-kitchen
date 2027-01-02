import app from '@adonisjs/core/services/app';
import vine from '@vinejs/vine';
import { operationInput, toolSchema, type McpToolbox } from '#app/mcp/toolbox';
import {
	containerHint,
	describeIngredients,
	expiresOnHint,
	expiryKindHint,
	ingredientOutput,
	sizeHint,
	stateHint,
	unitHint,
} from '#app/mcp/tools/inventory_tools';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import { RemoveShoppingItems } from '#inventory/actions/remove_shopping_items';
import { SaveTripPayment } from '#inventory/actions/save_trip_payment';
import { StorePurchases } from '#inventory/actions/store_purchases';
import { StoreReceipt } from '#inventory/actions/store_receipt';
import { UpdateShoppingItem } from '#inventory/actions/update_shopping_item';
import {
	CONTAINER_VALUES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import { CURRENCY_VALUES } from '#inventory/domain/spending';
import { InventorySettingsQuery } from '#inventory/queries/inventory_settings_query';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import { ShoppingTripsQuery } from '#inventory/queries/shopping_trips_query';
import type { Amount } from '#inventory/domain/amount';
import type { ShoppingItem } from '#inventory/domain/shopping_item';

const shopTownHint = {
	description: 'The town or the district of this shop, as the receipt or the user says; null when unknown',
};

const amountOutput = vine.object({
	quantity: vine.number(),
	unit: vine.enum(INGREDIENT_UNIT_VALUES),
	container: vine.enum(CONTAINER_VALUES).nullable().meta(containerHint),
	size: vine.number().nullable().meta(sizeHint),
});

const itemOutput = vine.object({
	id: vine.string(),
	ingredientId: vine
		.string()
		.nullable()
		.meta({ description: 'The ingredient of the pantry to buy again, null if it is not in there yet' }),
	name: vine.string(),
	wanted: amountOutput.clone().meta({
		description:
			'How much to buy: what somebody said, or else whole packs for what the planned recipes need or a low stock lacks, or one usual purchase',
	}),
	taken: amountOutput
		.clone()
		.nullable()
		.meta({ description: 'What went in the basket in the shop, not stored yet; null while it is still to buy' }),
	category: vine.enum(INGREDIENT_CATEGORY_VALUES),
	state: vine.enum(INGREDIENT_STATE_VALUES).meta(stateHint),
});

function toItemOutput(
	item: Pick<ShoppingItem, 'id' | 'ingredientId' | 'name' | 'taken' | 'category' | 'state'>,
	wanted: Amount,
) {
	return {
		id: item.id,
		ingredientId: item.ingredientId,
		name: item.name,
		wanted,
		taken: item.taken,
		category: item.category,
		state: item.state,
	};
}

export async function registerShoppingTools(toolbox: McpToolbox) {
	const [
		shoppingList,
		addShoppingItems,
		updateShoppingItem,
		removeShoppingItems,
		storePurchases,
		shoppingTrips,
		inventorySettings,
		saveTripPayment,
		storeReceipt,
	] = await Promise.all([
		app.container.make(ShoppingListQuery),
		app.container.make(AddShoppingItems),
		app.container.make(UpdateShoppingItem),
		app.container.make(RemoveShoppingItems),
		app.container.make(StorePurchases),
		app.container.make(ShoppingTripsQuery),
		app.container.make(InventorySettingsQuery),
		app.container.make(SaveTripPayment),
		app.container.make(StoreReceipt),
	]);

	const actor = toolbox.ctx.tokenOwner;

	toolbox.server.registerTool(
		'list_shopping_items',
		{
			title: toolbox.i18n.t('tools.list_shopping_items'),
			description:
				'Lists the items of the shopping list, aisle by aisle, in the order the household keeps, including those already in the basket. An ingredient that runs out or falls below its threshold joins it on its own, and so does what the planned recipes lack.',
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
						...toItemOutput(item, item.wanted),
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
			description: `Adds items to the shopping list. A name the pantry knows takes its category. Give an amount only when the user does: without one, the list wants what a low stock lacks, or one usual purchase, of the size bought last or of a common one. An item already on the list is not added twice: it keeps its quantity and leaves the basket if it was in it. For a recipe, use plan_recipe instead: the list then holds what the pantry lacks. Categories: ${toolbox.categoryHelp}`,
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
							added: result.value.added.map((item) => toItemOutput(item, item.amountToBuy(actor.locale))),
							alreadyListed: result.value.alreadyListed.map((item) =>
								toItemOutput(item, item.amountToBuy(actor.locale)),
							),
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
				'Changes the name of an item, how much of it is wanted, or its category or state. taken puts it in the basket with what was picked in the shop, and null takes it out. The name, category and state of an item tied to an ingredient (ingredientId) come from the pantry and do not change here, nor does the name of what a planned recipe needs. A new name the pantry knows ties the item to that ingredient. With the name of another item of the list, the item leaves the list and the other one is returned.',
			inputSchema: operationInput(UpdateShoppingItem.validator, {
				'wanted.quantity': { exclusiveMinimum: 0 },
				'wanted.unit': unitHint,
				'wanted.container': containerHint,
				'wanted.size': sizeHint,
				'taken.quantity': { exclusiveMinimum: 0 },
				'taken.unit': unitHint,
				'taken.container': containerHint,
				'taken.size': sizeHint,
				'state': stateHint,
			}),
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

				return result.ok
					? toolbox.result({ item: toItemOutput(result.value, result.value.amountToBuy(actor.locale)) })
					: toolbox.refusal(result.error);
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
				'Stores the items bought in the pantry and takes them off the list, at once. What is still missing stays on it: the packs left of a quantity somebody said, or what a low stock or a planned recipe lacks. amount is what was bought: without it, the item counts what is in the basket, or else what was wanted. A fresh product without expiresOn is stored without a date: ask for the dates the user can read, unless tracksExpiry of list_ingredients is false. The trip stays in the purchases of the household.',
			inputSchema: operationInput(vine.create(StorePurchases.validator.schema.omit(['discarded'])), {
				'purchases': { minItems: 1 },
				'purchases.id': { description: 'The id of the item in the shopping list' },
				'purchases.amount': { description: 'What was bought, when the list does not say it' },
				'purchases.amount.quantity': { exclusiveMinimum: 0 },
				'purchases.amount.unit': unitHint,
				'purchases.amount.container': containerHint,
				'purchases.amount.size': sizeHint,
				'purchases.expiresOn': expiresOnHint,
				'purchases.expiryKind': expiryKindHint,
			}),
			outputSchema: toolSchema(
				vine.create({
					ingredients: vine.array(ingredientOutput),
					tripId: vine
						.string()
						.nullable()
						.meta({ description: 'The shopping trip remembered, for record_trip_payment' }),
				}),
			),
			annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
		},
		toolbox.guard(async ({ household, purchases }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await storePurchases.execute(actor, { purchases, householdId: householdId.toString() });

				if (!result.ok) {
					return toolbox.refusal(result.error);
				}

				const { ingredients, tripId } = result.value;

				return toolbox.result({ ingredients: await describeIngredients(actor, householdId, ingredients), tripId });
			}),
		),
	);

	toolbox.server.registerTool(
		'list_shopping_trips',
		{
			title: toolbox.i18n.t('tools.list_shopping_trips'),
			description:
				'Lists the shopping trips put away by the household, the last one first: the day, the shop and what it cost when a member said so. Amounts are in cents: 2995 is 29.95.',
			inputSchema: operationInput(vine.create({ householdId: vine.string() })),
			outputSchema: toolSchema(
				vine.create({
					currency: vine.enum(CURRENCY_VALUES),
					trips: vine.array(
						vine.object({
							id: vine.string(),
							boughtOn: vine.string(),
							shop: vine.object({ name: vine.string(), town: vine.string().nullable() }).nullable(),
							itemCount: vine.number(),
							total: vine.number().nullable(),
							nonFoodTotal: vine.number().nullable(),
						}),
					),
				}),
			),
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		toolbox.guard(async ({ household }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const trips = await shoppingTrips.execute(actor, householdId);
				const settings = await inventorySettings.execute(actor, householdId);

				return trips && settings
					? toolbox.result({ currency: settings.currency, trips })
					: toolbox.refusal({ type: 'household_not_found' });
			}),
		),
	);

	toolbox.server.registerTool(
		'add_shopping_trip',
		{
			title: toolbox.i18n.t('tools.add_shopping_trip'),
			description: `Adds a shopping trip from a receipt the user gives you, with the price of each line. Each line says whether it is stored in the pantry. What was bought over the last days leaves the list, stored or not. For an old receipt, no line is stored: the trip joins the history and changes neither the stock nor the list. A receipt already stored, of the same shop, day and total, is refused. Name the products as list_ingredients does, and take each discount off its product. Categories: ${toolbox.categoryHelp}`,
			inputSchema: operationInput(vine.create(StoreReceipt.validator.schema.omit(['readingId'])), {
				'shop.name': { description: 'The name of the chain, without the town' },
				'shop.town': shopTownHint,
				'boughtOn': { description: 'The day printed, as yyyy-MM-dd' },
				'total': { description: 'What was paid, in cents: 2995 is 29.95' },
				'lines.text': { description: 'The line as printed, without its price' },
				'lines.productId': { description: 'The id of the ingredient it is, from list_ingredients' },
				'lines.itemId': {
					description:
						'The id of the item it brings, from list_shopping_items, when the list names it otherwise: "Râpé" for "EMMENTAL 3X70G". Then name the line as the list does',
				},
				'lines.isFood': { description: 'false for detergent, hygiene, bags or deposits' },
				'lines.isStocked': {
					description:
						'true to store it in the pantry: the food of a recent receipt, and what else the user wants to keep there',
				},
				'lines.state': stateHint,
				'lines.amount': { description: 'All that was bought on the line' },
				'lines.amount.unit': unitHint,
				'lines.amount.container': containerHint,
				'lines.amount.size': sizeHint,
				'lines.price': { description: 'What was paid for the whole line, in cents' },
				'lines.expiresOn': expiresOnHint,
			}),
			outputSchema: toolSchema(vine.create({ tripId: vine.string(), storedCount: vine.number() })),
			annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await storeReceipt.execute(actor, { ...input, householdId: householdId.toString() });

				return result.ok ? toolbox.result(result.value) : toolbox.refusal(result.error);
			}),
		),
	);

	toolbox.server.registerTool(
		'record_trip_payment',
		{
			title: toolbox.i18n.t('tools.record_trip_payment'),
			description:
				'Says where a shopping trip was made and what it cost, only as the user tells it. It replaces what was said before: null is unknown.',
			inputSchema: operationInput(SaveTripPayment.validator, {
				'id': { description: 'The id of the trip, from store_purchases or list_shopping_trips' },
				'shop.name': { description: 'The name of the shop, without the town' },
				'shop.town': shopTownHint,
				'total': { description: 'What was paid, in cents: 2995 is 29.95' },
				'nonFoodTotal': { description: 'The part of the total that is not food, in cents' },
			}),
			outputSchema: toolSchema(vine.create({ recorded: vine.boolean({ strict: true }) })),
			annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		toolbox.guard(async ({ household, ...input }) =>
			toolbox.inHousehold(household, async (householdId) => {
				const result = await saveTripPayment.execute(actor, { ...input, householdId: householdId.toString() });

				return result.ok ? toolbox.result({ recorded: true }) : toolbox.refusal(result.error);
			}),
		),
	);
}
