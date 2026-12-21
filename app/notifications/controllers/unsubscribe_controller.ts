import { inject } from '@adonisjs/core';
import { UnsubscribeFromExpiryMail } from '#notifications/actions/unsubscribe_from_expiry_mail';
import { ExpiryMailSubscriptionQuery } from '#notifications/queries/expiry_mail_subscription_query';
import type { HttpContext } from '@adonisjs/core/http';

/**
 * The link of the morning mail, open to whoever holds it. Mailboxes visit
 * it to scan it, so opening it changes nothing.
 */
@inject()
export default class UnsubscribeController {
	constructor(
		private readonly expiryMailSubscription: ExpiryMailSubscriptionQuery,
		private readonly unsubscribe: UnsubscribeFromExpiryMail,
	) {}

	async render({ params, inertia, response }: HttpContext) {
		const token: string = params.token;
		const subscription = await this.expiryMailSubscription.execute(token);

		if (!subscription) {
			response.status(404);

			return inertia.render('errors/not_found', {});
		}

		return inertia.render('notifications/unsubscribe', { token, isSubscribed: subscription.isSubscribed });
	}

	/**
	 * Posted by the page, or by the mailbox itself: the one-click unsubscribe
	 * of RFC 8058, which must not be answered with a redirect.
	 */
	async execute({ params, request, response }: HttpContext) {
		const token: string = params.token;
		const result = await this.unsubscribe.execute({ token });

		if (!result.ok) {
			return response.notFound();
		}

		if (request.header('x-inertia')) {
			return response.redirect().toRoute('notifications.unsubscribe.show', { token });
		}

		return response.noContent();
	}
}
