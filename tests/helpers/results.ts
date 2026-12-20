import type { Result } from '#core/result';

/**
 * The value of an operation a test needs to succeed, or an error that
 * names its refusal.
 */
export function valueOf<TValue>(result: Result<TValue, { type: string }>) {
	if (!result.ok) {
		throw new Error(`The operation was refused: ${result.error.type}`);
	}

	return result.value;
}
