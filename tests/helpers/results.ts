import type { Result } from '#core/result';

export function valueOf<TValue>(result: Result<TValue, { type: string }>) {
	if (!result.ok) {
		throw new Error(`The operation was refused: ${result.error.type}`);
	}

	return result.value;
}
