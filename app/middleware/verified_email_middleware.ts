import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';

export default class VerifiedEmailMiddleware {
	async handle(ctx: HttpContext, next: NextFn) {
		if (!ctx.auth.getUserOrFail().isEmailVerified) {
			return ctx.response.redirect().toRoute('verification.notice');
		}

		return next();
	}
}
