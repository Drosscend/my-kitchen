import { Identifier } from '#core/domain/identifier';

/**
 * How long an invitation opens its household.
 */
export const INVITATION_VALIDITY_DAYS = 7;

export class InvitationIdentifier extends Identifier<'InvitationIdentifier'> {}

export interface InvitationNotFoundError {
	type: 'invitation_not_found';
}

export interface UnverifiedEmailError {
	type: 'unverified_email';
}

/**
 * The page an invitation link opens, from the root of the site.
 */
export function invitationPath(token: string) {
	return `/invitations/${token}`;
}
