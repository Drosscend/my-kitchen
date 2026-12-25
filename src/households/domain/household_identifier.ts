import { Identifier } from '#core/domain/identifier';

export const HOUSEHOLD_ID_PATTERN = /^[a-z0-9]{1,64}$/;

export class HouseholdIdentifier extends Identifier<'HouseholdIdentifier'> {}
