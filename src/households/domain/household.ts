import { err, ok, type Result } from '#core/result'

export const MAX_HOUSEHOLD_NAME_LENGTH = 100

export interface InvalidHouseholdNameError {
  type: 'invalid_household_name'
}

/**
 * Only the creator manages a household: its name, its invitations and
 * its expiry warnings. A household whose creator left has no manager.
 */
export interface NotCreatorError {
  type: 'not_creator'
}

/**
 * A household takes the first name of its creator.
 */
export function defaultHouseholdName(firstName: string) {
  return `Foyer de ${firstName}`
}

export function validateHouseholdName(value: string): Result<string, InvalidHouseholdNameError> {
  const name = value.trim()

  return name && name.length <= MAX_HOUSEHOLD_NAME_LENGTH
    ? ok(name)
    : err({ type: 'invalid_household_name' })
}
