import type { HttpContext } from '@adonisjs/core/http';

/**
 * The row of `sessions` the cookie names, not the identifier of the cookie session.
 */
export function currentSessionId({ auth, session }: HttpContext): string {
	return session.get(auth.use('web').sessionKeyName);
}
