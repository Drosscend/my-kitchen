import app from '@adonisjs/core/services/app'
import { z } from 'zod'
import { shoppingErrorMessages } from '#app/inventory/error_messages'
import { householdField, type HouseholdScope } from '#app/mcp/household_scope'
import { toolError, toolResult } from '#app/mcp/tool_result'
import {
  category,
  categoryHelp,
  expiresOn,
  expiryKind,
  ingredientOutput,
  state,
  toOutput,
  unit,
} from '#app/mcp/tools/inventory_tools'
import { AddShoppingItems } from '#inventory/actions/add_shopping_items'
import { RemoveShoppingItems } from '#inventory/actions/remove_shopping_items'
import { StorePurchases } from '#inventory/actions/store_purchases'
import { UpdateShoppingItem } from '#inventory/actions/update_shopping_item'
import { ShoppingListQuery } from '#inventory/queries/shopping_list_query'
import type { ShoppingItem } from '#inventory/domain/shopping_item'
import type { ShoppingItemView } from '#inventory/queries/shopping_list_query'
import type { McpServer } from '@modelcontextprotocol/server'

const itemOutput = z.object({
  id: z.string(),
  ingredientId: z
    .string()
    .nullable()
    .describe("L'ingrédient du garde-manger à racheter, null s'il n'y est pas encore"),
  name: z.string(),
  quantity: z.number(),
  unit,
  category,
  state,
  isInBasket: z.boolean().describe('Déjà pris en magasin, pas encore rangé'),
})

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
  }
}

/**
 * The shopping list as tools, every one scoped to the token's owner.
 */
export async function registerShoppingTools(server: McpServer, households: HouseholdScope) {
  const [shoppingList, addShoppingItems, updateShoppingItem, removeShoppingItems, storePurchases] =
    await Promise.all([
      app.container.make(ShoppingListQuery),
      app.container.make(AddShoppingItems),
      app.container.make(UpdateShoppingItem),
      app.container.make(RemoveShoppingItems),
      app.container.make(StorePurchases),
    ])

  server.registerTool(
    'list_shopping_items',
    {
      title: 'Lister les courses',
      description:
        "Liste les articles de la liste de courses, rayon par rayon, ceux déjà dans le panier compris. Un ingrédient qui s'épuise ou passe sous son seuil y entre tout seul.",
      inputSchema: z.object({ household: householdField }),
      outputSchema: z.object({ items: z.array(itemOutput.extend({ aisle: z.string() })) }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ household }) =>
      households.run(household, async (householdId) => {
        const items = await shoppingList.execute(householdId)
        return toolResult({
          items: items.map((item) => ({ ...toItemOutput(item), aisle: item.aisleLabel })),
        })
      })
  )

  server.registerTool(
    'add_shopping_items',
    {
      title: 'Ajouter aux courses',
      description: `Ajoute des articles à la liste de courses. Un nom connu du garde-manger prend son unité et sa catégorie, et sans amount la quantité du dernier achat. Un article déjà dans la liste n'est pas ajouté en double et garde sa quantité. Pour une recette, comparer d'abord avec list_ingredients et n'ajouter que ce qui manque. Catégories : ${categoryHelp}.`,
      inputSchema: z.object({
        household: householdField,
        items: z
          .array(
            z.object({
              name: z.string(),
              amount: z
                .object({ quantity: z.number().positive(), unit })
                .optional()
                .describe('Quantité à acheter, pas celle de la recette quand elle est plus petite'),
              category: category.optional(),
              state: state.optional(),
            })
          )
          .min(1),
      }),
      outputSchema: z.object({ added: z.array(itemOutput), alreadyListed: z.array(itemOutput) }),
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    async ({ household, items }) =>
      households.run(household, async (householdId) => {
        const result = await addShoppingItems.execute({ householdId, items })

        return result.ok
          ? toolResult({
              added: result.value.added.map(toItemOutput),
              alreadyListed: result.value.alreadyListed.map(toItemOutput),
            })
          : toolError(shoppingErrorMessages[result.error.type])
      })
  )

  server.registerTool(
    'update_shopping_item',
    {
      title: 'Modifier un article des courses',
      description:
        "Change la quantité d'un article ou le met dans le panier. L'unité, la catégorie et l'état d'un article lié à un ingrédient (ingredientId) viennent du garde-manger et ne changent pas ici : une quantité donnée dans une autre unité est convertie.",
      inputSchema: z.object({
        household: householdField,
        id: z.string(),
        quantity: z.number().positive().optional(),
        unit: unit.optional(),
        category: category.optional(),
        state: state.optional(),
        isInBasket: z.boolean().optional(),
      }),
      outputSchema: z.object({ item: itemOutput }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ household, id, ...changes }) =>
      households.run(household, async (householdId) => {
        const result = await updateShoppingItem.execute({ householdId, id, changes })

        return result.ok
          ? toolResult({ item: toItemOutput(result.value) })
          : toolError(shoppingErrorMessages[result.error.type])
      })
  )

  server.registerTool(
    'remove_shopping_items',
    {
      title: 'Retirer des courses',
      description:
        "Retire des articles de la liste sans les ranger. Pour ce qui vient d'être acheté, utiliser store_purchases.",
      inputSchema: z.object({
        household: householdField,
        ids: z.array(z.string()).min(1),
      }),
      outputSchema: z.object({ removed: z.boolean() }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ household, ids }) =>
      households.run(household, async (householdId) => {
        await removeShoppingItems.execute({ householdId, ids })
        return toolResult({ removed: true })
      })
  )

  server.registerTool(
    'store_purchases',
    {
      title: 'Ranger les achats',
      description:
        "Range des articles achetés dans le garde-manger et les retire de la liste, en une fois. quantity et unit remplacent ceux de la liste si l'achat diffère. Un produit frais exige expiresOn : demander la date, ou passer null s'il n'en a pas.",
      inputSchema: z.object({
        household: householdField,
        purchases: z
          .array(
            z.object({
              id: z.string().describe("L'id de l'article dans la liste de courses"),
              quantity: z.number().positive().optional(),
              unit: unit.optional(),
              category: category.optional(),
              expiresOn: expiresOn.nullable().optional(),
              expiryKind: expiryKind.optional(),
            })
          )
          .min(1),
      }),
      outputSchema: z.object({ ingredients: z.array(ingredientOutput) }),
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
    },
    async ({ household, purchases }) =>
      households.run(household, async (householdId) => {
        const result = await storePurchases.execute({ householdId, purchases, discarded: [] })

        if (result.ok) {
          return toolResult({ ingredients: result.value.map(toOutput) })
        }

        return toolError(
          result.error.type === 'missing_expiry_date'
            ? `${shoppingErrorMessages.missing_expiry_date} : ${result.error.name}`
            : shoppingErrorMessages[result.error.type]
        )
      })
  )
}
