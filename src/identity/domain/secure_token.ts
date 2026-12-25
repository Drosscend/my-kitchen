import { createHash, randomBytes } from 'node:crypto';

interface SecureToken {
	value: string;
	hash: string;
}

export interface InvalidTokenError {
	type: 'invalid_token';
}

/**
 * Only the hash is stored, so a leaked database hands out no usable token.
 */
export function generateSecureToken(): SecureToken {
	const value = randomBytes(32).toString('base64url');

	return { value, hash: hashSecureToken(value) };
}

export function hashSecureToken(value: string) {
	return createHash('sha256').update(value).digest('hex');
}
