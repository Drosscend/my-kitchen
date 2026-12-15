import '@japa/assert'
import { test } from '@japa/runner'
import { type CommonProduct, type Ingredient } from './catalog.js'
import { inState, recognizeProduct, suggestProducts } from './product.js'

function ingredient(name: string, state: Ingredient['state'] = 'fresh'): Ingredient {
  return {
    id: `${name}:${state}`,
    name,
    quantity: 500,
    unit: 'g',
    unitLabel: 'g',
    categoryLabel: 'Produits laitiers et œufs',
    stateLabel: 'Frais',
    category: 'dairy',
    state,
    lowStockThreshold: 0,
    lastBatchQuantity: 250,
    updatedAt: '2026-12-12T08:00:00.000Z',
    isLowStock: false,
    isPerishable: true,
    expiresOn: null,
    expiryStatus: 'none',
    isUrgent: false,
    urgency: 0,
    daysLeft: null,
    defaultExpiryKind: 'use_by',
    batches: [],
  }
}

function common(name: string, changes: Partial<CommonProduct> = {}): CommonProduct {
  return {
    name,
    aliases: [],
    category: 'dairy',
    state: 'fresh',
    quantity: 250,
    unit: 'g',
    expiryKind: null,
    ...changes,
  }
}

const COMMON_PRODUCTS = [
  common('Beurre doux', { aliases: ['beurre'] }),
  common('Beurre demi-sel'),
  common('Œufs', { quantity: 6, unit: 'piece', expiryKind: 'best_before' }),
  common('Pâtes', { category: 'starches', state: 'dry', quantity: 500 }),
  common('Pâté', { category: 'meat' }),
  common('Lasagnes', { category: 'meals', quantity: 800 }),
]

test.group('Product', () => {
  test('suggests the pantry first, without repeating what it already keeps', ({ assert }) => {
    const suggestions = suggestProducts('beurre', [ingredient('Beurre doux')], COMMON_PRODUCTS)

    assert.deepEqual(
      suggestions.map((product) => [product.name, product.ingredient?.id ?? null]),
      [
        ['Beurre doux', 'Beurre doux:fresh'],
        ['Beurre demi-sel', null],
      ]
    )
    assert.lengthOf(suggestProducts(' ', [ingredient('Beurre doux')], COMMON_PRODUCTS), 0)
  })

  test('recognizes "{name}" as {category}')
    .with([
      { name: 'oeuf', category: 'dairy', quantity: 6 },
      { name: 'beurre', category: 'dairy', quantity: 250 },
      { name: 'pâté', category: 'meat', quantity: 250 },
      { name: 'PATES', category: 'starches', quantity: 500 },
      { name: 'Lasagnes maison', category: 'meals', quantity: 800 },
    ])
    .run(({ assert }, { name, category, quantity }) => {
      assert.containsSubset(recognizeProduct(name, [], COMMON_PRODUCTS), {
        name,
        category,
        quantity,
        ingredient: null,
      })
    })

  test('leaves the category of an unknown product to choose', ({ assert }) => {
    assert.containsSubset(recognizeProduct(' Gomasio ', [], COMMON_PRODUCTS), {
      name: 'Gomasio',
      category: '',
      quantity: null,
    })
  })

  test('restocks the ingredient in its usual state with its last purchase', ({ assert }) => {
    const pantry = [ingredient('Beurre doux', 'frozen'), ingredient('Beurre doux')]
    const butter = recognizeProduct('beurre doux', pantry, COMMON_PRODUCTS)

    assert.equal(butter.ingredient?.id, 'Beurre doux:fresh')
    assert.equal(butter.quantity, 250)
    assert.equal(
      recognizeProduct('beurre doux', pantry.slice(0, 1), COMMON_PRODUCTS).state,
      'frozen'
    )
  })

  test('targets another ingredient in another state', ({ assert }) => {
    const pantry = [ingredient('Beurre doux', 'frozen'), ingredient('Beurre doux')]
    const butter = recognizeProduct('Beurre doux', pantry, COMMON_PRODUCTS)

    assert.equal(
      inState(butter, 'frozen', pantry, COMMON_PRODUCTS).ingredient?.id,
      'Beurre doux:frozen'
    )
    assert.containsSubset(inState(butter, 'dry', pantry, COMMON_PRODUCTS), {
      name: 'Beurre doux',
      state: 'dry',
      ingredient: null,
    })
  })
})
