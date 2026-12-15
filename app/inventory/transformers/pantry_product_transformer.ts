import { BaseTransformer } from '@adonisjs/core/transformers'
import type { PantryProduct } from '#inventory/domain/pantry_product'

export default class PantryProductTransformer extends BaseTransformer<PantryProduct> {
  toObject() {
    return this.pick(this.resource, ['id', 'name', 'unit', 'category', 'state', 'quantity'])
  }
}
