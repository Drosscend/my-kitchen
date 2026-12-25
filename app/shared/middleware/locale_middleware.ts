import { I18n } from '@adonisjs/i18n';
import i18nManager from '@adonisjs/i18n/services/main';
import type { HttpContext } from '@adonisjs/core/http';
import type { NextFn } from '@adonisjs/core/types/http';

declare module '@adonisjs/core/http' {
	interface HttpContext {
		i18n: I18n;
	}
}

export default class LocaleMiddleware {
	handle(ctx: HttpContext, next: NextFn) {
		const locale = i18nManager.getSupportedLocaleFor(ctx.request.languages()) ?? i18nManager.defaultLocale;

		ctx.i18n = i18nManager.locale(locale);
		ctx.containerResolver.bindValue(I18n, ctx.i18n);

		return next();
	}
}
