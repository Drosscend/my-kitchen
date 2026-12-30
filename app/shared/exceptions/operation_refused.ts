import { Exception } from '@adonisjs/core/exceptions';
import { refusalText, type Refusal } from '#app/shared/refusals';
import type { HttpContext } from '@adonisjs/core/http';

/**
 * Thrown by a controller for a refusal with no field on the page: the message shows on the page the form came from, or
 * on `location` when that page may be gone.
 */
export class OperationRefused extends Exception {
	static override status = 422;

	constructor(
		private readonly refusal: { type: Refusal },
		private readonly location?: string,
	) {
		super(refusal.type, { code: refusal.type });
	}

	handle(_error: OperationRefused, { response, session, i18n }: HttpContext) {
		session.flash('error', refusalText(i18n, this.refusal));

		return this.location ? response.redirect(this.location) : response.redirect().back();
	}
}
