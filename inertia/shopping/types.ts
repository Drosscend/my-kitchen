import { type Data } from '@generated/data'
import { type RecipeIngredient } from '~/recipes/types'

export type ShoppingItem = Data.Inventory.ShoppingItem
export type PantryProduct = Data.Inventory.PantryProduct
export type CommonProduct = Pick<PantryProduct, 'name' | 'category' | 'state'>
export type RecipeShoppingIngredient = RecipeIngredient & {
  status: 'listed' | 'in_stock' | 'missing'
}
