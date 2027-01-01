import i18nManager from '@adonisjs/i18n/services/main';
import { test } from '@japa/runner';
import { IntlMessageFormat } from 'intl-messageformat';
import { AVATARS } from '#core/domain/avatar';
import { defaultLocale, locales } from '#core/domain/locale';
import { DEPARTURE_REASONS } from '#identity/domain/departure_reason';
import { AISLE_VALUES } from '#inventory/domain/aisle';
import {
	CONTAINER_VALUES,
	EXPIRY_KIND_VALUES,
	INGREDIENT_CATEGORY_VALUES,
	INGREDIENT_STATE_VALUES,
	INGREDIENT_UNIT_VALUES,
} from '#inventory/domain/catalog';
import { URGENT_STATUSES } from '#inventory/domain/expiry';

/**
 * What the parser of ICU messages calls a plain value, between braces.
 */
const ARGUMENT = 1;

type MessagePart = ReturnType<IntlMessageFormat['getAst']>[number];

function readMessage(message: string, locale: string) {
	const names = new Set<string>();
	const plurals: string[][] = [];

	function read(parts: MessagePart[]) {
		for (const part of parts) {
			if ('children' in part) {
				names.add(`<${part.value}>`);
				read(part.children);
			} else if ('options' in part) {
				names.add(part.value);

				for (const option of Object.values(part.options)) {
					read(option.value);
				}

				if ('pluralType' in part) {
					plurals.push(Object.keys(part.options));
				}
			} else if (part.type === ARGUMENT) {
				names.add(part.value);
			}
		}
	}

	read(new IntlMessageFormat(message, locale).getAst());

	return { names: [...names], plurals };
}

/**
 * French, Spanish, Italian and Portuguese only say "many" of whole millions, Polish from five on.
 */
function isEveryday(category: string, locale: string) {
	return category !== 'many' || new Intl.PluralRules(locale).select(5) === 'many';
}

test.group('Translations', () => {
	test('puts into words every name of the domain a person reads', ({ assert }) => {
		const texts = Object.keys(i18nManager.getTranslationsFor(defaultLocale));

		assert.includeMembers(texts, [
			...INGREDIENT_CATEGORY_VALUES.map((category) => `catalog.categories.${category}`),
			...INGREDIENT_UNIT_VALUES.map((unit) => `catalog.units.${unit}`),
			...['kg', 'cL', 'L'].map((unit) => `catalog.units.${unit}`),
			...CONTAINER_VALUES.map((container) => `catalog.containers.${container}`),
			...CONTAINER_VALUES.map((container) => `catalog.opened_containers.${container}`),
			...INGREDIENT_STATE_VALUES.map((state) => `catalog.states.${state}`),
			...EXPIRY_KIND_VALUES.map((kind) => `catalog.expiry_kinds.${kind}`),
			...AISLE_VALUES.map((aisle) => `catalog.aisles.${aisle}`),
			...AVATARS.map((avatar) => `account.avatars.${avatar}`),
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

	test('names the same values and tags in every language, and every plural of its own', ({ assert }) => {
		const known = i18nManager.getTranslationsFor(defaultLocale);

		for (const locale of locales) {
			const plurals = new Intl.PluralRules(locale).resolvedOptions().pluralCategories;

			for (const [identifier, message] of Object.entries(i18nManager.getTranslationsFor(locale))) {
				const found = readMessage(message, locale);

				assert.sameMembers(found.names, readMessage(known[identifier], defaultLocale).names, `${locale} ${identifier}`);

				for (const forms of found.plurals) {
					assert.includeMembers(
						forms,
						plurals.filter((category) => isEveryday(category, locale)),
						`${locale} ${identifier}`,
					);
				}
			}
		}
	});

	test('never leaves a French punctuation mark alone on a line', ({ assert }) => {
		for (const [identifier, message] of Object.entries(i18nManager.getTranslationsFor('fr'))) {
			assert.notMatch(message, / [?!:;%»]|« /, `a no-break space is missing in ${identifier}`);
		}
	});

	test('writes a curved apostrophe between two letters', ({ assert }) => {
		for (const locale of locales) {
			for (const [identifier, message] of Object.entries(i18nManager.getTranslationsFor(locale))) {
				assert.notMatch(message, /\p{L}'\p{L}/u, `a straight apostrophe is left in ${locale} ${identifier}`);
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
