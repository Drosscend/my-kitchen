import { test } from '@japa/runner'
import {
  convertQuantity,
  defaultExpiryKind,
  defaultState,
  isPerishable,
  unitLabel,
} from '#inventory/domain/catalog'

test.group('Inventory catalog', () => {
  test('freezing suspends perishability', ({ assert }) => {
    assert.isTrue(isPerishable('fresh', 'fish'))
    assert.isFalse(isPerishable('frozen', 'fish'))
    assert.isFalse(isPerishable('fresh', 'spices'))
  })

  test('keeps dry products out of the perishables', ({ assert }) => {
    assert.isFalse(isPerishable('dry', 'fish'))
    assert.isFalse(isPerishable('dry', 'vegetables'))
  })

  test('treats bread and cooked meals as perishables, unlike cans', ({ assert }) => {
    assert.isTrue(isPerishable(defaultState('bakery'), 'bakery'))
    assert.isTrue(isPerishable(defaultState('meals'), 'meals'))
    assert.isFalse(isPerishable(defaultState('canned'), 'canned'))
  })

  test('dates dry products with a best before date', ({ assert }) => {
    assert.equal(defaultExpiryKind('fish', 'fresh'), 'use_by')
    assert.equal(defaultExpiryKind('fish', 'dry'), 'best_before')
    assert.equal(defaultExpiryKind('spices', 'fresh'), 'best_before')
  })

  test('starts starches, spices and other groceries dry', ({ assert }) => {
    assert.equal(defaultState('starches'), 'dry')
    assert.equal(defaultState('spices'), 'dry')
    assert.equal(defaultState('other'), 'dry')
    assert.equal(defaultState('canned'), 'dry')
    assert.equal(defaultState('meat'), 'fresh')
  })

  test('pluralizes counted units only above one', ({ assert }) => {
    assert.equal(unitLabel('piece', 1), 'pièce')
    assert.equal(unitLabel('piece', 4), 'pièces')
    assert.equal(unitLabel('packet', 1), 'sachet')
    assert.equal(unitLabel('packet', 2), 'sachets')
    assert.equal(unitLabel('box', 1), 'boîte')
    assert.equal(unitLabel('box', 3), 'boîtes')
    assert.equal(unitLabel('g', 250), 'g')
  })

  test('converts between units of the same measure only', ({ assert }) => {
    assert.equal(convertQuantity(1.5, 'kg', 'g'), 1500)
    assert.equal(convertQuantity(250, 'mL', 'L'), 0.25)
    assert.equal(convertQuantity(3, 'piece', 'unit'), 3)
    assert.isNull(convertQuantity(3, 'piece', 'g'))
    assert.isNull(convertQuantity(1, 'packet', 'box'))
  })
})
