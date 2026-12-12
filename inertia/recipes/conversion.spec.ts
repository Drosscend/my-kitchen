import '@japa/assert'
import { test } from '@japa/runner'
import { convert, needsDensity } from './conversion.js'

test.group('Unit converter', () => {
  test('converts {value} {from} to {expected} {to}')
    .with([
      { value: 1.5, from: 'kg', to: 'g', density: undefined, expected: 1500 },
      { value: 25, from: 'cL', to: 'L', density: undefined, expected: 0.25 },
      { value: 3, from: 'cac', to: 'cas', density: undefined, expected: 1 },
      { value: 20, from: 'cL', to: 'g', density: 0.55, expected: 110 },
      { value: 110, from: 'g', to: 'cL', density: 0.55, expected: 20 },
      { value: 1, from: 'kg', to: 'L', density: 1.25, expected: 0.8 },
    ] as const)
    .run(({ assert }, { value, from, to, density, expected }) => {
      assert.closeTo(convert(value, from, to, density) ?? Number.NaN, expected, 1e-9)
    })

  test('needs a density between a mass and a volume only', ({ assert }) => {
    assert.isTrue(needsDensity('g', 'mL'))
    assert.isFalse(needsDensity('kg', 'g'))
    assert.isNull(convert(100, 'g', 'mL'))
  })
})
