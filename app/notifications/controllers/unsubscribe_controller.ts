import { inject } from '@adonisjs/core';
import { errors, type HttpContext } from '@adonisjs/core/http';
import { UnsubscribeFromExpiryMail } from '#notifications/actions/unsubscribe_from_expiry_mail';
import { ExpiryMailSubscriptionQuery } from '#notifications/queries/expiry_mail_subscription_query';

/**
 * Mailboxes visit the link to scan it, so opening it changes nothing.
 */
@inject()
export default class UnsubscribeController {
	constructor(
		private readonly expiryMailSubscription: ExpiryMailSubscriptionQuery,
		private readonly unsubscribe: UnsubscribeFromExpiryMail,
	) {}

	async render({ params, inertia }: HttpContext) {
		const token: string = params.token;
		const subscription = await this.expiryMailSubscription.execute(token);

		if (!subscription) {
			throw errors.E_HTTP_EXCEPTION.invoke('Not found', 404);
		}

		return inertia.render('notifications/unsubscribe', { token, isSubscribed: subscription.isSubscribed });
	}

	/**
	 * The one-click unsubscribe of a mailbox (RFC 8058) must not be answered with a redirect.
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
