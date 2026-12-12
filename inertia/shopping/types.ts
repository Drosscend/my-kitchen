import { type Data } from '@generated/data'
import { type RecipeIngredient } from '~/recipes/types'

export type ShoppingItem = Data.Shopping.ShoppingItem
export type PantryProduct = Data.Shopping.PantryProduct
export type CommonProduct = Pick<PantryProduct, 'name' | 'category' | 'state'>
export type RecipeShoppingIngredient = RecipeIngredient & {
  status: 'listed' | 'in_stock' | 'missing'
}
