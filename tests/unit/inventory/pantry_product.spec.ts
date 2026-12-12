import { test } from '@japa/runner'
import {
  COMMON_PRODUCTS,
  findCommonProduct,
  isHouseholdProduct,
} from '#inventory/domain/common_products'
import { findProduct, isSameProduct } from '#inventory/domain/pantry_product'

test.group('Pantry product', () => {
  test('recognizes a name whatever its case, accents and plural', ({ assert }) => {
    assert.isTrue(isSameProduct('Œufs', 'oeuf'))
    assert.isTrue(isSameProduct('Poireaux', 'poireau'))
    assert.isTrue(isSameProduct("Huile d'olive", 'huile d’olive'))
    assert.isTrue(isSameProduct('Chou-fleur', 'chou fleur'))
    assert.isFalse(isSameProduct('Riz', 'Riz basmati'))
  })

  test('tells a frozen product from a fresh one when asked', ({ assert }) => {
    const peas = [
      { name: 'Petits pois', state: 'frozen' },
      { name: 'Petits pois', state: 'fresh' },
    ] as const

    assert.equal(findProduct([...peas], 'petits pois')?.state, 'frozen')
    assert.equal(findProduct([...peas], 'petits pois', 'fresh')?.state, 'fresh')
    assert.isUndefined(findProduct([...peas], 'petits pois', 'dry'))
  })

  test('prefers the very spelling over a close one', ({ assert }) => {
    assert.equal(findCommonProduct('pâté')?.category, 'meat')
    assert.equal(findCommonProduct('pâtes')?.category, 'starches')
    assert.equal(findCommonProduct('beurre')?.name, 'Beurre doux')
  })

  test('lists each common product once, household ones apart', ({ assert }) => {
    for (const [index, product] of COMMON_PRODUCTS.entries()) {
      assert.isUndefined(
        COMMON_PRODUCTS.find(
          (other, position) =>
            position > index &&
            product.state === other.state &&
            isSameProduct(product.name, other.name)
        ),
        product.name
      )
    }

    assert.isTrue(isHouseholdProduct('éponge'))
    assert.isFalse(isHouseholdProduct('Tofu'))
  })
})
