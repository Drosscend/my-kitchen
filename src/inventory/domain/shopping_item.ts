import { Entity } from '#core/domain/entity'
import { err, ok, type Result } from '#core/result'
import {
  convertQuantity,
  defaultState,
  type IngredientCategory,
  type IngredientState,
  type IngredientUnit,
} from '#inventory/domain/catalog'
import { findCommonProduct } from '#inventory/domain/common_products'
import { ShoppingItemIdentifier } from '#inventory/domain/shopping_item_identifier'
import { capitalize } from '#utils/text'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type { PantryProduct } from '#inventory/domain/pantry_product'

interface ShoppingItemProperties {
  id: ShoppingItemIdentifier
  householdId: HouseholdIdentifier
  /**
   * The ingredient to restock, or null for something the pantry does not
   * know. A linked item takes its name, unit, category and state from it.
   */
  ingredientId: string | null
  name: string
  quantity: number
  unit: IngredientUnit
  category: IngredientCategory
  state: IngredientState
  isInBasket: boolean
  createdAt: Date
}

export interface Amount {
  quantity: number
  unit: IngredientUnit
}

export interface NewShoppingItem {
  name: string
  amount?: Amount
  category?: IngredientCategory
  state?: IngredientState
}

/**
 * What an item was when it left the list, to put it back.
 */
export type RemovedShoppingItem = Omit<ShoppingItemProperties, 'id' | 'householdId'>

export type ShoppingItemChanges = Partial<
  Pick<ShoppingItemProperties, 'quantity' | 'unit' | 'category' | 'state' | 'isInBasket'>
>

export interface ShoppingItemNotFoundError {
  type: 'shopping_item_not_found'
}

export interface InvalidPurchaseQuantityError {
  type: 'invalid_purchase_quantity'
}

export interface IncompatibleUnitError {
  type: 'incompatible_unit'
}

export type InvalidShoppingItemError = InvalidPurchaseQuantityError | IncompatibleUnitError

type Product = Pick<
  PantryProduct,
  'id' | 'name' | 'unit' | 'category' | 'state' | 'lowStockThreshold' | 'lastBatchQuantity'
>

/**
 * There is always something to buy: the quantity is strictly positive.
 */
export function validatePurchaseQuantity(
  value: number
): Result<number, InvalidPurchaseQuantityError> {
  return Number.isFinite(value) && value > 0
    ? ok(value)
    : err({ type: 'invalid_purchase_quantity' })
}

/**
 * Without a past purchase, the threshold gives the scale.
 */
function usualQuantity(product: Product) {
  return (
    product.lastBatchQuantity ??
    (product.lowStockThreshold || (product.unit === 'g' || product.unit === 'mL' ? 500 : 1))
  )
}

export class ShoppingItem extends Entity<ShoppingItemProperties> {
  get id() {
    return this.getIdentifier().toString()
  }

  get householdId() {
    return this.props.householdId
  }

  get ingredientId() {
    return this.props.ingredientId
  }

  get name() {
    return this.props.name
  }

  get quantity() {
    return this.props.quantity
  }

  get unit() {
    return this.props.unit
  }

  get category() {
    return this.props.category
  }

  get state() {
    return this.props.state
  }

  get isInBasket() {
    return this.props.isInBasket
  }

  get createdAt() {
    return this.props.createdAt
  }

  static create(properties: ShoppingItemProperties) {
    return new ShoppingItem(properties)
  }

  /**
   * An amount the unit of the pantry cannot express, three onions counted
   * in grams, gives way to the usual quantity.
   */
  static forProduct(householdId: HouseholdIdentifier, product: Product, amount?: Amount) {
    return new ShoppingItem({
      id: ShoppingItemIdentifier.generate(),
      householdId,
      ingredientId: product.id,
      name: product.name,
      quantity:
        (amount && convertQuantity(amount.quantity, amount.unit, product.unit)) ??
        usualQuantity(product),
      unit: product.unit,
      category: product.category,
      state: product.state,
      isInBasket: false,
      createdAt: new Date(),
    })
  }

  /**
   * Something the pantry does not know: the common products fill in what
   * is not said.
   */
  static unlinked(householdId: HouseholdIdentifier, input: NewShoppingItem) {
    const name = input.name.trim()
    const common = findCommonProduct(name)
    const category = input.category ?? common?.category ?? 'other'

    return new ShoppingItem({
      id: ShoppingItemIdentifier.generate(),
      householdId,
      ingredientId: null,
      name: capitalize(name),
      quantity: input.amount?.quantity ?? common?.quantity ?? 1,
      unit: input.amount?.unit ?? common?.unit ?? 'piece',
      category,
      state: input.state ?? common?.state ?? defaultState(category),
      isInBasket: false,
      createdAt: new Date(),
    })
  }

  /**
   * An item put back as it was, at its place in the list. A linked item
   * whose ingredient is gone keeps its own copy and loses the link.
   */
  static restored(
    householdId: HouseholdIdentifier,
    removed: RemovedShoppingItem,
    product?: Product
  ) {
    return new ShoppingItem({
      ...removed,
      id: ShoppingItemIdentifier.generate(),
      householdId,
      ...(product
        ? {
            ingredientId: product.id,
            name: product.name,
            unit: product.unit,
            category: product.category,
            state: product.state,
          }
        : { ingredientId: null }),
    })
  }

  backToList() {
    return new ShoppingItem({ ...this.props, isInBasket: false })
  }

  /**
   * The pantry decides the unit, category and state of a linked item: a
   * quantity given in another unit is converted. A new category brings its
   * default state along.
   */
  with({
    quantity,
    unit,
    isInBasket,
    ...details
  }: ShoppingItemChanges): Result<ShoppingItem, InvalidShoppingItemError> {
    const isLinked = this.props.ingredientId !== null
    const { category, state } = isLinked ? {} : details
    const converted =
      isLinked && unit && quantity !== undefined
        ? convertQuantity(quantity, unit, this.props.unit)
        : quantity

    if (converted === null) {
      return err({ type: 'incompatible_unit' })
    }

    const validQuantity = validatePurchaseQuantity(converted ?? this.props.quantity)

    if (!validQuantity.ok) {
      return validQuantity
    }

    return ok(
      new ShoppingItem({
        ...this.props,
        quantity: validQuantity.value,
        unit: isLinked ? this.props.unit : (unit ?? this.props.unit),
        category: category ?? this.props.category,
        state:
          state ??
          (category && category !== this.props.category
            ? defaultState(category)
            : this.props.state),
        isInBasket: isInBasket ?? this.props.isInBasket,
      })
    )
  }
}
