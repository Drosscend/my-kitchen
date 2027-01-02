import { Entity } from '#core/domain/entity';
import { err, ok, type Result } from '#core/result';
import type { AvatarName } from '#core/domain/avatar';
import type { Locale } from '#core/domain/locale';
import type { EmailAddress } from '#identity/domain/email_address';
import type { UserIdentifier } from '#identity/domain/user_identifier';

export const MAX_NAME_LENGTH = 100;

interface UserProperties {
	id: UserIdentifier;
	name: string;
	email: EmailAddress;
	/**
	 * Null for an account created through Google that never set a password.
	 */
	passwordHash: string | null;
	googleId: string | null;
	emailVerifiedAt: Date | null;
	avatar: AvatarName;
	locale: Locale;
	timeZone: string;
	welcomedAt: Date | null;
}

export interface InvalidFirstNameError {
	type: 'invalid_first_name';
}

export function validateFirstName(value: string): Result<string, InvalidFirstNameError> {
	const name = value.trim();

	return name && name.length <= MAX_NAME_LENGTH ? ok(name) : err({ type: 'invalid_first_name' });
}

export function guessFirstName(email: EmailAddress) {
	const local = email.toString().split('@')[0].split('+')[0];
	const words = local.split(/[^\p{L}]+/u).filter(Boolean);
	const word = words.find((candidate) => candidate.length > 1) ?? words[0];

	if (!word) {
		return local.slice(0, MAX_NAME_LENGTH);
	}

	return word.charAt(0).toLocaleUpperCase('fr') + word.slice(1, MAX_NAME_LENGTH).toLocaleLowerCase('fr');
}

export class User extends Entity<UserProperties> {
	get id() {
		return this.getIdentifier().toString();
	}

	get name() {
		return this.props.name;
	}

	get email() {
		return this.props.email.toString();
	}

	get emailAddress() {
		return this.props.email;
	}

	get passwordHash() {
		return this.props.passwordHash;
	}

	get hasPassword() {
		return this.props.passwordHash !== null;
	}

	get googleId() {
		return this.props.googleId;
	}

	get isEmailVerified() {
		return this.props.emailVerifiedAt !== null;
	}

	get avatar() {
		return this.props.avatar;
	}

	get locale() {
		return this.props.locale;
	}

	get timeZone() {
		return this.props.timeZone;
	}

	/**
	 * Whether the account went through the welcome, to its end or not.
	 */
	get isWelcomed() {
		return this.props.welcomedAt !== null;
	}

	static create(properties: UserProperties) {
		return new User(properties);
	}
}
