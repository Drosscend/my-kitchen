import type { HttpContext } from '@adonisjs/core/http';

/**
 * The row of `sessions` the cookie names, not the identifier of the cookie session.
 */
export function currentSessionId({ auth, session }: HttpContext): string {
	return session.get(auth.use('web').sessionKeyName);
}

/**
 * For an Action that opened the session itself, where the `login` of the guard would open a second one.
 */
export function adoptSession({ auth, session }: HttpContext, sessionId: string) {
	session.put(auth.use('web').sessionKeyName, sessionId);
	session.regenerate();
}
