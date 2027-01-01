import type { Device } from '#identity/domain/device';
import type { I18n } from '@adonisjs/i18n';

export function deviceName(i18n: I18n, { browser, system }: Device) {
	const name = browser ?? i18n.t('account.unknown_browser');

	return system ? i18n.t('account.device', { browser: name, system }) : name;
}
