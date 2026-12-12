import { test } from '@japa/runner'
import { EmailAddress } from '#identity/domain/email_address'

test.group('EmailAddress', () => {
  test('normalizes whitespace and casing when created', ({ assert }) => {
    const email = EmailAddress.create('  ADA.Lovelace@Example.COM  ')

    assert.isTrue(email.ok)

    if (email.ok) {
      assert.equal(email.value.toString(), 'ada.lovelace@example.com')
    }
  })

  test('rejects invalid email addresses', ({ assert }) => {
    assert.deepEqual(EmailAddress.create('not-an-email'), {
      ok: false,
      error: { type: 'invalid_email_address' },
    })
  })
})
