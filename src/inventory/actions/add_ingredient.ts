import { inject } from '@adonisjs/core'
import { err, ok, type Result } from '#core/result'
import { convertQuantity, defaultState } from '#inventory/domain/catalog'
import { validateExpiryDate } from '#inventory/domain/expiry'
import {
  Ingredient,
  validateName,
  validateQuantity,
  type InvalidIngredientError,
} from '#inventory/domain/ingredient'
import { IngredientIdentifier } from '#inventory/domain/ingredient_identifier'
import { findProduct } from '#inventory/domain/pantry_product'
import { PantryProductsQuery } from '#inventory/queries/pantry_products_query'
import { IngredientRepository } from '#inventory/repositories/ingredient_repository'
import { TransactionManager } from '#shared/services/transaction_manager'
import type { HouseholdIdentifier } from '#households/domain/household_identifier'
import type {
  ExpiryKind,
  IngredientCategory,
  IngredientState,
  IngredientUnit,
} from '#inventory/domain/catalog'

export interface AddIngredientParams {
  householdId: HouseholdIdentifier
  name: string
  quantity: number
  unit: IngredientUnit
  category: IngredientCategory
  /**
   * The default state of the category when not given.
   */
  state?: IngredientState
  lowStockThreshold?: number
  expiresOn?: string | null
  expiryKind?: ExpiryKind
}

export type AddIngredientResult = Result<Ingredient, InvalidIngredientError>

/**
 * The quantity becomes a batch, with the expiry date if any. A product the
 * pantry already keeps in that state gets it, and only a new one, or one
 * counted in a unit that does not convert, becomes another ingredient; an
 * empty ingredient starts with no batch.
 */
@inject()
export class AddIngredient {
  constructor(
    private readonly ingredients: IngredientRepository,
    private readonly pantryProducts: PantryProductsQuery,
    private readonly transactions: TransactionManager
  ) {}

  async execute(params: AddIngredientParams): Promise<AddIngredientResult> {
    const name = validateName(params.name)

    if (!name.ok) {
      return err(name.error)
    }

    const quantity = validateQuantity(params.quantity)

    if (!quantity.ok) {
      return err(quantity.error)
    }

    const lowStockThreshold = validateQuantity(params.lowStockThreshold ?? 0)

    if (!lowStockThreshold.ok) {
      return err(lowStockThreshold.error)
    }

    const expiresOn = params.expiresOn ? validateExpiryDate(params.expiresOn) : ok(null)

    if (!expiresOn.ok) {
      return err(expiresOn.error)
    }

    const state = params.state ?? defaultState(params.category)
    const now = new Date()
    const known = await this.#findKnown(params.householdId, params.unit, state, name.value)
    const ingredient =
      known ??
      Ingredient.create({
        id: IngredientIdentifier.generate(),
        householdId: params.householdId,
        name: name.value,
        unit: params.unit,
        category: params.category,
        state,
        lowStockThreshold: lowStockThreshold.value,
        lastBatchQuantity: null,
        batches: [],
        createdAt: now,
        updatedAt: now,
      })
    const converted = convertQuantity(quantity.value, params.unit, ingredient.unit)
    const stocked = converted
      ? ingredient.withBatch(
          { quantity: converted, expiresOn: expiresOn.value, expiryKind: params.expiryKind },
          now
        )
      : ingredient

    await this.transactions.run(() =>
      known ? this.ingredients.update(stocked) : this.ingredients.insert(stocked)
    )
    return ok(stocked)
  }

  async #findKnown(
    householdId: HouseholdIdentifier,
    unit: IngredientUnit,
    state: IngredientState,
    name: string
  ) {
    const products = await this.pantryProducts.execute(householdId)
    const product = findProduct(
      products.filter((candidate) => convertQuantity(1, unit, candidate.unit) !== null),
      name,
      state
    )
    return product ? this.ingredients.findInHousehold(householdId, product.id) : null
  }
}
