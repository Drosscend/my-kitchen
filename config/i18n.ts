import app from '@adonisjs/core/services/app';
import { defineConfig, formatters, loaders } from '@adonisjs/i18n';
import { defaultLocale, locales } from '#core/domain/locale';

const i18nConfig = defineConfig({
	defaultLocale,
	supportedLocales: [...locales],
	formatter: formatters.icu(),
	loaders: [
		loaders.fs({
			location: app.languageFilesPath(),
		}),
	],
});

export default i18nConfig;
