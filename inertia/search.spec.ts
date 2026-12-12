import '@japa/assert'
import { test } from '@japa/runner'
import { normalizeText, search } from './search.js'

const PANTRY = [
  'Beurre doux',
  'Chou-fleur',
  'Courgettes',
  'Crème fraîche',
  'Huile d’olive',
  'Lait',
  'Laitue',
  'Œufs',
  'Riz basmati',
  'Saumon fumé',
  'Tomates',
]

function find(query: string) {
  return search(PANTRY, query, (name) => [name])
}

test.group('Search', () => {
  test('finds {expected} with "{query}"')
    .with([
      { query: 'oeuf', expected: 'Œufs' },
      { query: 'OE', expected: 'Œufs' },
      { query: 'œuf', expected: 'Œufs' },
      { query: 'creme fraiche', expected: 'Crème fraîche' },
      { query: "huile d'olive", expected: 'Huile d’olive' },
      { query: '  beurre   doux ', expected: 'Beurre doux' },
      { query: 'doux beurre', expected: 'Beurre doux' },
      { query: 'chou fleur', expected: 'Chou-fleur' },
      { query: 'choufleur', expected: 'Chou-fleur' },
      { query: 'cuorgette', expected: 'Courgettes' },
      { query: 'corgette', expected: 'Courgettes' },
      { query: 'tomatte', expected: 'Tomates' },
      { query: 'samon fume', expected: 'Saumon fumé' },
    ])
    .run(({ assert }, { query, expected }) => {
      assert.deepEqual(find(query), [expected])
    })

  test('accepts a typo only when nothing matches exactly', ({ assert }) => {
    assert.deepEqual(find('laitu'), ['Laitue'])
    assert.deepEqual(find('lait'), ['Lait', 'Laitue'])
  })

  test('finds nothing for an unknown product', ({ assert }) => {
    assert.isEmpty(find('kimchi'))
  })

  test('keeps every item, in order, for a blank query', ({ assert }) => {
    assert.deepEqual(find('  '), PANTRY)
  })

  test('matches the words of a query across the texts of an item', ({ assert }) => {
    const recipes = [
      { title: 'Tarte fine', ingredients: ['Poireaux', 'Œufs'] },
      { title: 'Riz au lait', ingredients: ['Riz rond', 'Lait'] },
    ]

    assert.deepEqual(
      search(recipes, 'tarte poireau', (recipe) => [recipe.title, ...recipe.ingredients]),
      [recipes[0]]
    )
  })

  test('strips a text of its case, accents and punctuation', ({ assert }) => {
    assert.equal(normalizeText(' Crème d’Isigny, œuf '), 'creme d isigny oeuf')
  })
})
