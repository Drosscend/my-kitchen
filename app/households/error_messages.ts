import type {
	CreatorStaysError,
	HouseholdNotFoundError,
	MemberNotFoundError,
	NotCreatorError,
} from '#households/domain/household';
import type { InvitationNotFoundError, UnverifiedEmailError } from '#households/domain/household_invitation';
import type { InvalidEmailAddressError } from '#identity/domain/email_address';

type HouseholdError =
	| HouseholdNotFoundError
	| NotCreatorError
	| CreatorStaysError
	| MemberNotFoundError
	| InvitationNotFoundError
	| UnverifiedEmailError
	| InvalidEmailAddressError;

export const householdErrorMessages = {
	household_not_found: 'Foyer introuvable',
	not_creator: 'Seul le créateur du foyer peut le gérer',
	creator_stays: 'Le créateur reste toujours dans son foyer',
	member_not_found: 'Ce membre ne fait pas partie du foyer',
	invitation_not_found: "Cette invitation n'est plus valable",
	unverified_email: 'Confirme ton adresse e-mail pour rejoindre un foyer',
	invalid_email_address: "L'adresse e-mail n'est pas valide",
} satisfies Record<HouseholdError['type'], string>;
