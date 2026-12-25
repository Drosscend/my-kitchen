/**
 * A household whose creator deleted their account has no manager.
 */
export interface NotCreatorError {
	type: 'not_creator';
}

/**
 * A stranger cannot tell a household that does not exist from one they are not in.
 */
export interface HouseholdNotFoundError {
	type: 'household_not_found';
}

export interface CreatorStaysError {
	type: 'creator_stays';
}

export interface MemberNotFoundError {
	type: 'member_not_found';
}

export function defaultHouseholdName(firstName: string) {
	return `Foyer de ${firstName}`;
}
