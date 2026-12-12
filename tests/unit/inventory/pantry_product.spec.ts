import { test } from '@japa/runner'
import { COMMON_PRODUCTS, isHouseholdProduct } from '#inventory/domain/common_products'
import { findProduct, isSameProduct } from '#inventory/domain/pantry_product'

test.group('Pantry product', () => {
  test('recognizes a name whatever its case, accents and plural', ({ assert }) => {
    assert.isTrue(isSameProduct('Œufs', 'oeuf'))
    assert.isTrue(isSameProduct('Poireaux', 'poireau'))
    assert.isTrue(isSameProduct("Huile d'olive", 'huile d’olive'))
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

  test('lists each common product once, household ones apart', ({ assert }) => {
    for (const [index, product] of COMMON_PRODUCTS.entries()) {
      assert.isUndefined(
        COMMON_PRODUCTS.find(
          (other, position) => position > index && isSameProduct(product.name, other.name)
        ),
        product.name
      )
    }

    assert.isTrue(isHouseholdProduct('éponge'))
    assert.isFalse(isHouseholdProduct('Tofu'))
  })
})
