import { randomInt } from 'node:crypto';
import { hashSecureToken } from '#identity/domain/secure_token';
import type { UserIdentifier } from '#identity/domain/user_identifier';

export const EMAIL_CODE_PATTERN = /^\d{6}$/;
export const EMAIL_CODE_VALIDITY_HOURS = 1;

export interface InvalidEmailCodeError {
	type: 'invalid_email_code';
}

export function generateEmailCode(userId: UserIdentifier) {
	const value = randomInt(0, 1_000_000).toString().padStart(6, '0');

	return { value, hash: hashEmailCode(userId, value) };
}

/**
 * Two accounts may receive the same code, which only opens the account it was sent for.
 */
export function hashEmailCode(userId: UserIdentifier, code: string) {
	return hashSecureToken(`${userId.toString()}:${code}`);
}
