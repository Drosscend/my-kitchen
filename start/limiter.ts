import { createHash } from 'node:crypto';
import { isIPv6 } from 'node:net';
import { Exception } from '@adonisjs/core/exceptions';
import { errors } from '@adonisjs/limiter';
import limiter from '@adonisjs/limiter/services/main';
import vine from '@vinejs/vine';
import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';

/**
 * The limit leaves room for the homes behind a single address.
 */
export const guestThrottle = limiter.define('guest', ({ request }) =>
	limiter
		.allowRequests(100)
		.every('15 minutes')
		.usingKey(`guest_${networkOf(request.ip())}`),
);

/**
 * Counted per account and per address: across addresses, anyone could lock another person out. The key is a digest, as
 * the address may be of any size.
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
export const passwordThrottle = limiter.define('password', ({ auth }) =>
	limiter.allowRequests(10).every('15 minutes').usingKey(`password_${auth.getUserOrFail().id}`),
);

/**
 * A six digit code is guessable, and the address may be that of somebody else.
 */
export const emailCodeThrottle = limiter.define('email_code', ({ auth }) =>
	limiter.allowRequests(5).every('15 minutes').usingKey(`email_code_${auth.getUserOrFail().id}`),
);

export const signupThrottle = limiter.define('signup', ({ request }) =>
	limiter
		.allowRequests(5)
		.every('1 hour')
		.usingKey(`signup_${networkOf(request.ip())}`),
);

export const mailThrottle = limiter.define('mail', ({ request }) =>
	limiter
		.allowRequests(3)
		.every('1 hour')
		.usingKey(`mail_${networkOf(request.ip())}`),
);

export const invitationThrottle = limiter.define('invitation', ({ auth }) =>
	limiter.allowRequests(10).every('1 hour').usingKey(`invitation_${auth.getUserOrFail().id}`),
);

export const testPushThrottle = limiter.define('test_push', ({ auth }) =>
	limiter.allowRequests(10).every('15 minutes').usingKey(`test_push_${auth.getUserOrFail().id}`),
);

/**
 * A six digit code is guessable.
 */
export const joinThrottle = limiter.define('join', ({ request }) =>
	limiter
		.allowRequests(20)
		.every('1 minute')
		.usingKey(`join_${networkOf(request.ip())}`),
);

export const mcpThrottle = limiter.define('mcp', ({ tokenOwner }) =>
	limiter.allowRequests(300).every('1 minute').usingKey(`mcp_${tokenOwner.id}`),
);

export const demoThrottle = limiter.define('demo', ({ request }) =>
	limiter
		.allowRequests(10)
		.every('1 hour')
		.usingKey(`demo_${networkOf(request.ip())}`),
);

/**
 * Every device polls these routes twice a second, so only the unknown codes count.
 */
export async function sessionGuessThrottle({ request, response }: HttpContext, next: NextFn) {
	const misses = limiter.use({ requests: 20, duration: '1 minute' });
	const key = `session_guess_${networkOf(request.ip())}`;
	const usage = await misses.get(key);

	if (usage?.remaining === 0) {
		throw new errors.E_TOO_MANY_REQUESTS(usage);
	}

	try {
		await next();
	} catch (error) {
		if (error instanceof Exception && error.status === 404) {
			await misses.increment(key);
		}

		throw error;
	}

	if (response.getStatus() === 404) {
		await misses.increment(key);
	}
}

/**
 * A connection in IPv6 usually holds a whole /64 block, and an IPv4 address written in IPv6 stays whole, as all of them
 * share one.
 */
export function networkOf(address: string) {
	if (!isIPv6(address) || address.includes('.')) {
		return address;
	}

	const [start, end] = address.split('::').map((part) => part.split(':'));
	const groups = end ? [...start, ...Array<string>(8 - start.length - end.length).fill('0'), ...end] : start;

	return groups.slice(0, 4).join(':');
}

export const receiptThrottle = limiter.define('receipt', ({ auth }) =>
	limiter.allowRequests(30).every('10 minutes').usingKey(`receipt_${auth.getUserOrFail().id}`),
);
