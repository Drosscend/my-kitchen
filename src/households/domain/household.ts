/**
 * A household takes the first name of its creator, who may not have
 * given one.
 */
export function defaultHouseholdName(firstName: string | null) {
  return firstName ? `Foyer de ${firstName}` : 'Mon foyer'
}
