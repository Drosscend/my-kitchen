import { createHash } from 'node:crypto';
import { isIPv6 } from 'node:net';
import { errors } from '@adonisjs/limiter';
import limiter from '@adonisjs/limiter/services/main';
import vine from '@vinejs/vine';
import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';

/**
 * Trying many accounts or links from one address is stopped there, with room for the homes behind a single address.
 */
export const guestThrottle = limiter.define('guest', ({ request }) => {
	return limiter
		.allowRequests(100)
		.every('15 minutes')
		.usingKey(`guest_${networkOf(request.ip())}`);
});

/**
 * Counted per account and per address: across addresses, anyone could lock another person out. The key holds a digest,
 * as the e-mail is not validated yet and may be of any size.
 */
export const accountThrottle = limiter.define('account', ({ request }) => {
	const email = request.input('email');
	const account = vine.helpers.isString(email) ? email.trim().toLowerCase() : '';
	const digest = createHash('sha256').update(account).digest('base64url');

	return limiter
		.allowRequests(10)
		.every('15 minutes')
		.usingKey(`account_${networkOf(request.ip())}_${digest}`);
});

/**
 * A session left open must not serve to guess the password behind it.
 */
export const passwordThrottle = limiter.define('password', ({ auth }) => {
	return limiter.allowRequests(10).every('15 minutes').usingKey(`password_${auth.getUserOrFail().id}`);
});

export const signupThrottle = limiter.define('signup', ({ request }) => {
	return limiter
		.allowRequests(5)
		.every('1 hour')
		.usingKey(`signup_${networkOf(request.ip())}`);
});

/**
 * Shared by what sends a mail on demand: the reset request, the resend of a
 * confirmation and the change of address.
 */
export const mailThrottle = limiter.define('mail', ({ request }) => {
	return limiter
		.allowRequests(3)
		.every('1 hour')
		.usingKey(`mail_${networkOf(request.ip())}`);
});

/**
 * Invitations are mailed to addresses the creator types: a budget of its
 * own, per account.
 */
export const invitationThrottle = limiter.define('invitation', ({ auth }) => {
	return limiter.allowRequests(10).every('1 hour').usingKey(`invitation_${auth.getUserOrFail().id}`);
});

/**
 * Each test makes the server call the push service of a device.
 */
export const testPushThrottle = limiter.define('test_push', ({ auth }) => {
	return limiter.allowRequests(10).every('15 minutes').usingKey(`test_push_${auth.getUserOrFail().id}`);
});

/**
 * A six digit code is guessable: joining gets its own budget per address.
 */
export const joinThrottle = limiter.define('join', ({ request }) => {
	return limiter
		.allowRequests(20)
		.every('1 minute')
		.usingKey(`join_${networkOf(request.ip())}`);
});

export const mcpThrottle = limiter.define('mcp', ({ tokenOwner }) => {
	return limiter.allowRequests(300).every('1 minute').usingKey(`mcp_${tokenOwner.id}`);
});

/**
 * Every share of the home page demo stores a session.
 */
export const demoThrottle = limiter.define('demo', ({ request }) => {
	return limiter
		.allowRequests(10)
		.every('1 hour')
		.usingKey(`demo_${networkOf(request.ip())}`);
});

/**
 * The session routes are polled twice a second by every device, so only
 * the unknown codes count: an address collecting them is guessing.
 */
export async function sessionGuessThrottle({ request, response }: HttpContext, next: NextFn) {
	const misses = limiter.use({ requests: 20, duration: '1 minute' });
	const key = `session_guess_${networkOf(request.ip())}`;
	const usage = await misses.get(key);

	if (usage?.remaining === 0) {
		throw new errors.E_TOO_MANY_REQUESTS(usage);
	}

	await next();

	if (response.getStatus() === 404) {
		await misses.increment(key);
	}
}

/**
 * A connection in IPv6 usually holds a whole /64 block, and may change address within it for each request. An IPv4
 * address written in IPv6 stays whole, as all of them share one block.
 */
export function networkOf(address: string) {
	if (!isIPv6(address) || address.includes('.')) {
		return address;
	}

	const [start, end] = address.split('::').map((part) => part.split(':'));
	const groups = end ? [...start, ...Array<string>(8 - start.length - end.length).fill('0'), ...end] : start;

	return groups.slice(0, 4).join(':');
}
