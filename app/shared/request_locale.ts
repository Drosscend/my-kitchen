import i18nManager from '@adonisjs/i18n/services/main';
import type { Locale } from '#core/domain/locale';
import type { HttpContext } from '@adonisjs/core/http';
import type { I18n } from '@adonisjs/i18n';

declare module '@adonisjs/core/http' {
	interface HttpContext {
		i18n: I18n;
	}
}

export function setRequestLocale(ctx: HttpContext, locale: Locale) {
	ctx.i18n = i18nManager.locale(locale);
}
