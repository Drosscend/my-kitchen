import { setRequestLocale } from '#app/shared/request_locale';
import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';

export default class UserLocaleMiddleware {
	handle(ctx: HttpContext, next: NextFn) {
		if (ctx.auth.user) {
			setRequestLocale(ctx, ctx.auth.user.locale);
		}

		return next();
	}
}
