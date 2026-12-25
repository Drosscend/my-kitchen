import i18nManager from '@adonisjs/i18n/services/main';
import { test } from '@japa/runner';
import { IntlMessageFormat } from 'intl-messageformat';
import { defaultLocale, locales } from '#core/domain/locale';
import { DEPARTURE_REASONS } from '#identity/domain/departure_reason';
import { AISLE_VALUES } from '#inventory/domain/aisle';
import {
	EXPIRY_KIND_VALUES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import { URGENT_STATUSES } from '#inventory/domain/expiry';

test.group('Translations', () => {
	test('puts into words every name of the domain a person reads', ({ assert }) => {
		const texts = Object.keys(i18nManager.getTranslationsFor(defaultLocale));

		assert.includeMembers(texts, [
			...INGREDIENT_CATEGORY_VALUES.map((category) => `catalog.categories.${category}`),
			...INGREDIENT_UNIT_VALUES.map((unit) => `catalog.units.${unit}`),
			...INGREDIENT_STATE_VALUES.map((state) => `catalog.states.${state}`),
			...EXPIRY_KIND_VALUES.map((kind) => `catalog.expiry_kinds.${kind}`),
			...AISLE_VALUES.map((aisle) => `catalog.aisles.${aisle}`),
			...DEPARTURE_REASONS.map((reason) => `account.departure_reasons.${reason}`),
			...URGENT_STATUSES.flatMap((status) => [`push.expiry.status.${status}`, `push.expiry.count.${status}`]),
		]);
	});

	test('gives the same messages in every language', ({ assert }) => {
		const known = Object.keys(i18nManager.getTranslationsFor(defaultLocale)).sort();

		for (const locale of locales) {
			assert.deepEqual(Object.keys(i18nManager.getTranslationsFor(locale)).sort(), known, locale);
		}
	});

	test('writes messages the browser can format', ({ assert }) => {
		for (const locale of locales) {
			for (const message of Object.values(i18nManager.getTranslationsFor(locale))) {
				assert.doesNotThrow(() => new IntlMessageFormat(message, locale));
			}
		}
	});

	test('counts the units in words from two on', ({ assert }) => {
		const i18n = i18nManager.locale('fr');

		assert.deepEqual(
			[1, 2, 250].map((count) => i18n.t('catalog.units.piece', { count })),
			['pièce', 'pièces', 'pièces'],
		);
		assert.equal(i18n.t('catalog.units.g', { count: 250 }), 'g');
	});
});
