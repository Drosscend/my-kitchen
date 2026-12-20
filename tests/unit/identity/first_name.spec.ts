import { test } from '@japa/runner'
import { EmailAddress } from '#identity/domain/email_address'
import { guessFirstName, validateFirstName } from '#identity/domain/user'

function guess(address: string) {
  const email = EmailAddress.create(address)

  if (!email.ok) {
    throw new Error('The test email address must be valid')
  }

  return guessFirstName(email.value)
}

test.group('First name', () => {
  test('reads the first word of an address', ({ assert }) => {
    assert.equal(guess('kevin.veronesi+courses@example.com'), 'Kevin')
    assert.equal(guess('MARIE-claire@example.com'), 'Marie')
    assert.equal(guess('j.dupont@example.com'), 'Dupont')
    assert.equal(guess('léa_2024@example.com'), 'Léa')
    assert.equal(guess('x@example.com'), 'X')
    assert.equal(guess('12345@example.com'), '12345')
  })

  test('refuses a blank first name', ({ assert }) => {
    assert.deepEqual(validateFirstName('  Ada '), { ok: true, value: 'Ada' })
    assert.deepEqual(validateFirstName('   '), {
      ok: false,
      error: { type: 'invalid_first_name' },
    })
  })
})
