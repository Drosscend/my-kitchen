import { Identifier } from '#core/domain/identifier';

export const INVITATION_VALIDITY_DAYS = 7;

export class InvitationIdentifier extends Identifier<'InvitationIdentifier'> {}

export interface InvitationNotFoundError {
	type: 'invitation_not_found';
}

export interface AlreadyMemberError {
	type: 'already_member';
}

export interface UnverifiedEmailError {
	type: 'unverified_email';
}

export function invitationPath(token: string) {
	return `/invitations/${token}`;
}
