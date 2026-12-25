import { setRequestLocale } from '#app/shared/request_locale';
import { defaultLocale, localeOf } from '#core/domain/locale';
import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';

export const LOCALE_COOKIE = 'locale';

/**
 * The address of a public page says its language, whoever reads it: search engines file each one under its own.
 */
export default class PageLocaleMiddleware {
	handle(ctx: HttpContext, next: NextFn) {
		const locale = localeOf(ctx.params.locale ?? defaultLocale);
		setRequestLocale(ctx, locale);
		ctx.response.plainCookie(LOCALE_COOKIE, locale, { maxAge: '1y' });

		return next();
	}
}
