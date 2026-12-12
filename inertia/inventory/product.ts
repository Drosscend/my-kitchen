import { type CommonProduct, type Ingredient } from '~/inventory/catalog'
import { normalizeText, search } from '../search.js'

/**
 * What fills in the add form: an ingredient of the pantry to restock, a
 * common product, or a new one still without a category.
 */
export interface Product {
  name: string
  category: string
  state: string
  unit: string
  quantity: number | null
  expiryKind: string | null
  ingredient: Ingredient | null
}

/**
 * Mirrors the server: plurals do not count either.
 */
function productKey(name: string) {
  return normalizeText(name)
    .split(' ')
    .map((word) => (word.length > 3 ? word.replace(/[sx]$/, '') : word))
    .join(' ')
}

/**
 * The very spelling wins over a close one: "Pâté" is not "Pâtes".
 */
function findByName<TProduct extends { name: string }>(
  products: TProduct[],
  name: string
): TProduct | undefined {
  const matches = products.filter((product) => productKey(product.name) === productKey(name))
  const spelling = name.trim().toLowerCase()
  return matches.find((product) => product.name.toLowerCase() === spelling) ?? matches[0]
}

export function findIngredient(ingredients: Ingredient[], name: string, state: string) {
  return findByName(
    ingredients.filter((ingredient) => ingredient.state === state),
    name
  )
}

/**
 * Failing the product itself, the longest one the name holds: "Lasagnes
 * maison" are lasagne.
 */
function findCommonProduct(
  commonProducts: CommonProduct[],
  name: string
): CommonProduct | undefined {
  const key = productKey(name)

  return (
    findByName(commonProducts, name) ??
    commonProducts.find(({ aliases }) => aliases.some((alias) => productKey(alias) === key)) ??
    commonProducts
      .filter((product) => ` ${key} `.includes(` ${productKey(product.name)} `))
      .toSorted((a, b) => b.name.length - a.name.length)[0]
  )
}

function toProduct(ingredient: Ingredient, commonProducts: CommonProduct[]): Product {
  return {
    name: ingredient.name,
    category: ingredient.category,
    state: ingredient.state,
    unit: ingredient.unit,
    quantity: ingredient.lastBatchQuantity,
    expiryKind: findCommonProduct(commonProducts, ingredient.name)?.expiryKind ?? null,
    ingredient,
  }
}

export function suggestProducts(
  name: string,
  ingredients: Ingredient[],
  commonProducts: CommonProduct[]
): Product[] {
  if (!normalizeText(name)) {
    return []
  }

  return [
    ...search(ingredients, name, (ingredient) => [ingredient.name])
      .slice(0, 4)
      .map((ingredient) => toProduct(ingredient, commonProducts)),
    ...search(commonProducts, name, (product) => [product.name, ...product.aliases])
      .filter((product) => !findIngredient(ingredients, product.name, product.state))
      .map((product) => ({ ...product, ingredient: null })),
  ].slice(0, 5)
}

export function recognizeProduct(
  name: string,
  ingredients: Ingredient[],
  commonProducts: CommonProduct[]
): Product {
  const common = findCommonProduct(commonProducts, name)
  const ingredient =
    findIngredient(ingredients, name, common?.state ?? 'fresh') ?? findByName(ingredients, name)

  if (ingredient) {
    return toProduct(ingredient, commonProducts)
  }

  return {
    category: '',
    state: 'fresh',
    unit: 'piece',
    quantity: null,
    expiryKind: null,
    ...common,
    name: name.trim(),
    ingredient: null,
  }
}

/**
 * Frozen butter and fresh butter are two lines of the pantry: another state
 * restocks another ingredient, or starts one.
 */
export function inState(
  product: Product,
  state: string,
  ingredients: Ingredient[],
  commonProducts: CommonProduct[]
): Product {
  const ingredient = findIngredient(ingredients, product.name, state)
  return ingredient
    ? toProduct(ingredient, commonProducts)
    : { ...product, state, ingredient: null }
}
