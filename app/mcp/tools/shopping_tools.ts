import app from '@adonisjs/core/services/app';
import vine from '@vinejs/vine';
import { operationInput, toolSchema, type McpToolbox } from '#app/mcp/toolbox';
import {
	categoryHelp,
	expiresOnHint,
	expiryKindHint,
	ingredientOutput,
	stateHint,
	toOutput,
} from '#app/mcp/tools/inventory_tools';
import { AddShoppingItems } from '#inventory/actions/add_shopping_items';
import { RemoveShoppingItems } from '#inventory/actions/remove_shopping_items';
import { StorePurchases } from '#inventory/actions/store_purchases';
import { UpdateShoppingItem } from '#inventory/actions/update_shopping_item';
import { INGREDIENT_CATEGORY_VALUES, INGREDIENT_STATE_VALUES, INGREDIENT_UNIT_VALUES } from '#inventory/domain/catalog';
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query';
import type { ShoppingItem } from '#inventory/domain/shopping_item';
import type { ShoppingItemView } from '#inventory/queries/shopping_list_query';

const itemOutput = vine.object({
	id: vine.string(),
	ingredientId: vine
		.string()
		.nullable()
		.meta({ description: "L'ingrédient du garde-manger à racheter, null s'il n'y est pas encore" }),
	name: vine.string(),
	quantity: vine.number(),
	unit: vine.enum(INGREDIENT_UNIT_VALUES),
	category: vine.enum(INGREDIENT_CATEGORY_VALUES),
	state: vine.enum(INGREDIENT_STATE_VALUES).meta(stateHint),
	isInBasket: vine.boolean({ strict: true }).meta({ description: 'Déjà pris en magasin, pas encore rangé' }),
});

function toItemOutput(item: ShoppingItem | ShoppingItemView) {
	return {
		id: item.id,
		ingredientId: item.ingredientId,
		name: item.name,
		quantity: item.quantity,
		unit: item.unit,
		category: item.category,
		state: item.state,
		isInBasket: item.isInBasket,
	};
}

/**
 * The shopping list as tools, every one scoped to a household of the token's owner.
 */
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
			title: 'Lister les courses',
			description:
				"Liste les articles de la liste de courses, rayon par rayon, ceux déjà dans le panier compris. Un ingrédient qui s'épuise ou passe sous son seuil y entre tout seul.",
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
					items: items.map((item) => ({ ...toItemOutput(item), aisle: item.aisleLabel })),
				});
			}),
		),
	);

	toolbox.server.registerTool(
		'add_shopping_items',
		{
			title: 'Ajouter aux courses',
			description: `Ajoute des articles à la liste de courses. Un nom connu du garde-manger prend son unité et sa catégorie ; sans amount, ou si son unité ne se convertit pas, il prend la quantité habituelle, celle du dernier achat si elle est connue. Un article déjà dans la liste n'est pas ajouté en double : il garde sa quantité et ressort du panier s'il y était. Pour une recette, comparer d'abord avec list_ingredients et n'ajouter que ce qui manque. Catégories : ${categoryHelp}.`,
			inputSchema: operationInput(AddShoppingItems.validator, {
				'items': { minItems: 1 },
				'items.amount': { description: 'Quantité à acheter, pas celle de la recette quand elle est plus petite' },
				'items.amount.quantity': { exclusiveMinimum: 0 },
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
			title: 'Modifier un article des courses',
			description:
				"Change la quantité, l'unité, la catégorie ou l'état d'un article, ou le met dans le panier et l'en retire. L'unité, la catégorie et l'état d'un article lié à un ingrédient (ingredientId) viennent du garde-manger et ne changent pas ici : une quantité donnée dans une autre unité est convertie, ou refusée si l'unité ne se convertit pas.",
			inputSchema: operationInput(
				vine.create({
					...UpdateShoppingItem.validator.schema.getProperties(),
					isInBasket: vine.boolean({ strict: true }).optional(),
				}),
				{ quantity: { exclusiveMinimum: 0 }, state: stateHint },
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
			title: 'Retirer des courses',
			description:
				"Retire des articles de la liste sans les ranger. Pour ce qui vient d'être acheté, utiliser store_purchases.",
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
			title: 'Ranger les achats',
			description:
				"Range des articles achetés dans le garde-manger et les retire de la liste, en une fois. quantity et unit remplacent ceux de la liste si l'achat diffère. Un produit frais exige expiresOn : demander la date, ou passer null s'il n'en a pas.",
			inputSchema: operationInput(vine.create(StorePurchases.validator.schema.omit(['discarded'])), {
				'purchases': { minItems: 1 },
				'purchases.id': { description: "L'id de l'article dans la liste de courses" },
				'purchases.quantity': { exclusiveMinimum: 0 },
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
