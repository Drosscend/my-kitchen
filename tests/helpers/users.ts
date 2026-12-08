import app from '@adonisjs/core/services/app'
import { RegisterUser } from '#identity/actions/register_user'
import { SignInWithGoogle } from '#identity/actions/sign_in_with_google'
import { EmailAddress } from '#identity/domain/email_address'
import { User } from '#identity/domain/user'
import { UserIdentifier } from '#identity/domain/user_identifier'
import { db } from '#shared/services/db'

export const TEST_PASSWORD = 'a-secure-password'

/**
 * An in-memory user for unit tests, never persisted.
 */
export function makeUser(overrides: Partial<{ id: UserIdentifier; email: string }> = {}) {
  const email = EmailAddress.create(overrides.email ?? 'ada@example.com')

  if (!email.ok) {
    throw new Error('The test email address must be valid')
  }

  return User.create({
    id: overrides.id ?? UserIdentifier.generate(),
    name: 'Ada Lovelace',
    email: email.value,
    passwordHash: 'hashed',
    googleId: null,
    emailVerifiedAt: new Date('2026-01-01T00:00:00Z'),
  })
}

/**
 * A persisted user for tests that go through the database.
 */
export async function createUser(email: string, emailVerified = true) {
  const registerUser = await app.container.make(RegisterUser)
  const result = await registerUser.execute({
    name: 'Ada Lovelace',
    email,
    password: TEST_PASSWORD,
    emailVerified,
  })

  if (!result.ok) {
    throw new Error(`Cannot create the test user: ${result.error.type}`)
  }

  return result.value
}

/**
 * A persisted account created through Google, without a password.
 */
export async function createGoogleUser(email: string, googleId = 'google-ada') {
  const signInWithGoogle = await app.container.make(SignInWithGoogle)
  const result = await signInWithGoogle.execute({
    googleId,
    email,
    emailVerified: true,
    name: 'Ada',
  })

  if (!result.ok) {
    throw new Error(`Cannot create the Google test user: ${result.error.type}`)
  }

  return result.value.user
}

export function storedUser(email: string) {
  return db
    .selectFrom('users')
    .select(['id', 'name', 'email', 'email_verified_at', 'password', 'google_id'])
    .where('email', '=', email)
    .executeTakeFirst()
}
