import { Identifier } from '#core/domain/identifier';

/**
 * The shape of a household identifier in an address.
 */
export const HOUSEHOLD_ID_PATTERN = /^[a-z0-9]{1,64}$/;

export class HouseholdIdentifier extends Identifier<'HouseholdIdentifier'> {}
