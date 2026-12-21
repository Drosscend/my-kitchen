import type { EmailMismatchError } from '#identity/actions/delete_account';
import type { SameEmailError } from '#identity/actions/request_email_change';
import type { OAuthConnectionNotFoundError } from '#identity/actions/revoke_oauth_connection';
import type { InvalidEmailAddressError } from '#identity/domain/email_address';
import type { InvalidCredentialsError } from '#identity/domain/password';
import type { InvalidTokenError } from '#identity/domain/secure_token';
import type { InvalidFirstNameError } from '#identity/domain/user';
import type { EmailAlreadyTakenError } from '#identity/repositories/user_repository';

type IdentityError =
	| InvalidEmailAddressError
	| EmailAlreadyTakenError
	| InvalidCredentialsError
	| SameEmailError
	| InvalidTokenError
	| OAuthConnectionNotFoundError
	| EmailMismatchError
	| InvalidFirstNameError;

export const identityErrorMessages = {
	invalid_email_address: "L'adresse e-mail n'est pas valide",
	email_already_taken: 'Un compte existe déjà pour cette adresse',
	invalid_credentials: 'Mot de passe incorrect',
	same_email: "C'est déjà l'adresse du compte",
	invalid_token: 'Ce lien est invalide ou a expiré',
	oauth_connection_not_found: 'Application introuvable',
	email_mismatch: "L'adresse saisie n'est pas celle du compte",
	invalid_first_name: 'Indique ton prénom',
} satisfies Record<IdentityError['type'], string>;
