import type { EmailMismatchError } from '#identity/actions/delete_account';
import type { GoogleAccountTakenError, GoogleAlreadyLinkedError } from '#identity/actions/link_google_account';
import type { SameEmailError } from '#identity/actions/request_email_change';
import type { OAuthConnectionNotFoundError } from '#identity/actions/revoke_oauth_connection';
import type { GoogleNotLinkedError, PasswordRequiredError } from '#identity/actions/unlink_google_account';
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
	| GoogleAccountTakenError
	| GoogleAlreadyLinkedError
	| GoogleNotLinkedError
	| PasswordRequiredError
	| InvalidFirstNameError;

export const identityErrorMessages = {
	invalid_email_address: "L'adresse e-mail n'est pas valide",
	email_already_taken: 'Un compte existe déjà pour cette adresse',
	invalid_credentials: 'Mot de passe incorrect',
	same_email: "C'est déjà l'adresse du compte",
	invalid_token: 'Ce lien est invalide ou a expiré',
	oauth_connection_not_found: 'Application introuvable',
	email_mismatch: "L'adresse saisie n'est pas celle du compte",
	google_account_taken: 'Ce compte Google est déjà lié à un autre compte Mon Garde-Manger',
	google_already_linked: 'Un compte Google est déjà lié à ton compte',
	google_not_linked: "Aucun compte Google n'est lié à ton compte",
	password_required: "Définis d'abord un mot de passe pour délier Google",
	invalid_first_name: 'Indique ton prénom',
} satisfies Record<IdentityError['type'], string>;
