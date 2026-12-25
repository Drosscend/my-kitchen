import i18nManager from '@adonisjs/i18n/services/main';
import { LOCALE_COOKIE } from '#app/shared/middleware/page_locale_middleware';
import { setRequestLocale } from '#app/shared/request_locale';
import { defaultLocale, localeOf, locales } from '#core/domain/locale';
import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';

/**
 * A visitor keeps the language of the last public page they read, else gets the best one their browser asks for. An
 * account has its own, set once it is known.
 */
export default class LocaleMiddleware {
	handle(ctx: HttpContext, next: NextFn) {
		setRequestLocale(ctx, this.#visitorLocale(ctx));

		return next();
	}

	#visitorLocale({ request }: HttpContext) {
		const lastRead = locales.find((locale) => locale === request.plainCookie(LOCALE_COOKIE));

		if (lastRead) {
			return lastRead;
		}

		const languages = request.languages();

		if (languages.length === 0 || languages[0] === '*') {
			return defaultLocale;
		}

		return localeOf(i18nManager.getSupportedLocaleFor(languages) ?? 'en');
	}
}
