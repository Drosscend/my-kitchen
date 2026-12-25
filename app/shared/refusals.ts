import type refusals from '#resources/lang/fr/refusals.json';
import type { I18n } from '@adonisjs/i18n';

export type Refusal = keyof typeof refusals;

export function refusalText(i18n: I18n, error: { type: Refusal }) {
	return i18n.t(`refusals.${error.type}`, { ...error });
}
