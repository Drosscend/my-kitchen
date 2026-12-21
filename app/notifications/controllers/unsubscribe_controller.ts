import { inject } from '@adonisjs/core';
import { UnsubscribeFromExpiryMail } from '#notifications/actions/unsubscribe_from_expiry_mail';
import type { HttpContext } from '@adonisjs/core/http';

/**
 * The one-click unsubscribe of RFC 8058, posted by the mailbox itself.
 */
@inject()
export default class UnsubscribeController {
	constructor(private readonly unsubscribe: UnsubscribeFromExpiryMail) {}

	async execute({ params, response }: HttpContext) {
		const result = await this.unsubscribe.execute({ token: params.token });

		if (!result.ok) {
			return response.notFound();
		}

		return response.noContent();
	}
}
