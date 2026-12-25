import { HttpContext } from '@adonisjs/core/http';
import app from '@adonisjs/core/services/app';
import { I18n } from '@adonisjs/i18n';
import i18nManager from '@adonisjs/i18n/services/main';
import vine from '@vinejs/vine';
import type { MessagesProviderContact } from '@vinejs/vine/types';

app.container.bind(I18n, () => i18nManager.locale(i18nManager.defaultLocale));

/**
 * An operation validates its own input, so its messages follow the language of the current request.
 */
vine.messagesProvider = {
	getMessage(...message: Parameters<MessagesProviderContact['getMessage']>) {
		const i18n = HttpContext.get()?.i18n ?? i18nManager.locale(i18nManager.defaultLocale);

		return i18n.createMessagesProvider().getMessage(...message);
	},
};
