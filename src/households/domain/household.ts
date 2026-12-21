/**
 * Only the creator manages a household: its name, its invitations and
 * its expiry warnings. A household whose creator left has no manager.
 */
export interface NotCreatorError {
	type: 'not_creator';
}

/**
 * The household does not exist, or its actor is not one of its members:
 * a stranger cannot tell which.
 */
export interface HouseholdNotFoundError {
	type: 'household_not_found';
}

/**
 * The creator never leaves their household, nor is removed from it.
 */
export interface CreatorStaysError {
	type: 'creator_stays';
}

export interface MemberNotFoundError {
	type: 'member_not_found';
}

/**
 * A household takes the first name of its creator.
 */
export function defaultHouseholdName(firstName: string) {
	return `Foyer de ${firstName}`;
}
