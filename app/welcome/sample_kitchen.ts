import { DateTime } from 'luxon';
import { demoRecipe } from '#cooking/domain/demo_recipe';
import { localeOf } from '#core/domain/locale';
import { expiryStatus, warningDaysFor } from '#inventory/domain/expiry';
import { defaultInventorySettings } from '#inventory/domain/inventory_settings';
import { priceBook } from '#inventory/domain/price';
import type { IngredientCategory } from '#inventory/domain/catalog';
import type { Currency } from '#inventory/domain/spending';
import type { ShoppingItemView } from '#inventory/queries/shopping_list_query';
import type { ShoppingPricesView } from '#inventory/queries/shopping_prices_query';
import type { RecipePantryView } from '#recipes/queries/recipe_pantry_query';
import type { I18n } from '@adonisjs/i18n';

interface SampleProduct {
	/**
	 * In `sample_kitchen.products`, or an ingredient of the demo recipe.
	 */
	name: string;
	category: IngredientCategory;
	grams: number;
}

const PANTRY: (SampleProduct & { expiresIn: number })[] = [
	{ name: 'sample_kitchen.products.mushrooms', category: 'vegetables', grams: 250, expiresIn: 0 },
	{ name: 'sample_kitchen.products.avocados', category: 'fruits', grams: 400, expiresIn: 1 },
	{ name: 'demo_recipe.ingredients.aubergine', category: 'vegetables', grams: 350, expiresIn: 2 },
	{ name: 'sample_kitchen.products.carrots', category: 'vegetables', grams: 1000, expiresIn: 9 },
];

/**
 * `cents` are those of a kilogram, in euros, in the cheapest shop.
 */
const LIST: (SampleProduct & { shop: 'market' | 'supermarket'; cents: number })[] = [
	{ name: 'demo_recipe.ingredients.tomatoes', category: 'vegetables', grams: 500, shop: 'market', cents: 279 },
	{ name: 'sample_kitchen.products.cucumber', category: 'vegetables', grams: 300, shop: 'market', cents: 249 },
	{ name: 'sample_kitchen.products.leeks', category: 'vegetables', grams: 600, shop: 'market', cents: 229 },
	{ name: 'sample_kitchen.products.bananas', category: 'fruits', grams: 600, shop: 'supermarket', cents: 179 },
];

/**
 * The euro cents of a kilogram each month, from January, and what each year back was beside this one.
 */
const SEASONAL_PRICES = [229, 295, 349, 399, null, null, null, null, 429, 369, 289, 249];
const YEAR_RATES = [1, 0.96, 0.9, 0.87];

const SHOWN_INGREDIENTS = 5;

const MISSING_REF = 'tomatoes';

const SERVING_CENTS = 125;

/**
 * What a euro is worth, for the currencies a language starts with.
 */
const CURRENCY_RATES: Partial<Record<Currency, number>> = { PLN: 4, BRL: 5 };

/**
 * A made-up kitchen, which the welcome shows with the components of the application. Nothing in it comes from an account.
 */
export function sampleKitchen(i18n: I18n, today: string) {
	const locale = localeOf(i18n.locale);
	const { currency } = defaultInventorySettings(locale);
	const currentDay = DateTime.fromISO(today, { zone: 'utc' });
	const priceIn = (euroCents: number) => Math.round(euroCents * (CURRENCY_RATES[currency] ?? 1));
	const shopOf = (shop: 'market' | 'supermarket') => ({ name: i18n.t(`sample_kitchen.shops.${shop}`), town: null });
	const amountOf = (grams: number) => ({ quantity: grams, unit: 'g' as const, container: null, size: null });

	function noteOf({ name, category, grams, expiresIn }: (typeof PANTRY)[number]) {
		const expiresOn = currentDay.plus({ days: expiresIn }).toFormat('yyyy-MM-dd');

		return {
			id: name,
			name: i18n.t(name),
			category,
			amount: amountOf(grams),
			expiresOn,
			daysLeft: expiresIn,
			expiryStatus: expiryStatus(
				{ on: expiresOn, kind: 'use_by' },
				{ category, state: 'fresh', today, warningDays: warningDaysFor(category) },
			),
		};
	}

	const items = LIST.map(({ name, category, grams }): ShoppingItemView => {
		const amount = amountOf(grams);

		return {
			id: name,
			ingredientId: null,
			name: i18n.t(name),
			category,
			state: 'fresh',
			aisle: 'produce',
			wanted: amount,
			taken: null,
			usualAmount: amount,
			isNeeded: false,
			isHousehold: false,
			stock: [],
		};
	});

	const prices = LIST.map(({ name, shop, cents }): ShoppingPricesView['items'][number] => ({
		itemId: name,
		currency,
		unit: 'g',
		container: null,
		shops: [{ shop: shopOf(shop), boughtOn: today, cents: priceIn(cents), isCheapest: true }],
	}));

	const fruit = i18n.t('sample_kitchen.products.seasonal_fruit');

	const purchases = Array.from({ length: 36 }, (_, index) => currentDay.minus({ months: index })).flatMap((day) => {
		const cents = SEASONAL_PRICES[day.month - 1];
		const yearRate = YEAR_RATES[currentDay.year - day.year];

		return cents === null
			? []
			: [
					{
						tripId: day.toFormat('yyyy-MM'),
						boughtOn: day.toFormat('yyyy-MM-dd'),
						shop: shopOf(day.month % 3 === 0 ? 'market' : 'supermarket'),
						ingredientId: null,
						name: fruit,
						category: 'fruits' as const,
						amount: amountOf(1000),
						price: priceIn(cents * yearRate),
					},
				];
	});

	const history = priceBook(purchases, currency, today).historyOf({ id: null, name: fruit });
	const recipe = demoRecipe(i18n);

	const ingredients = recipe.ingredients
		.slice(0, SHOWN_INGREDIENTS)
		.map(({ ref, name, amount, unit }): RecipePantryView => {
			const isInStock = ref !== MISSING_REF;

			return {
				ref,
				name,
				amount,
				unit,
				used: null,
				product: null,
				isSuggested: false,
				isMeasured: true,
				isInStock,
				isListed: !isInStock,
			};
		});

	return {
		notes: PANTRY.map(noteOf),
		items,
		prices,
		fruit: { name: fruit, history },
		recipe: { title: recipe.title, servingCents: priceIn(SERVING_CENTS), currency, ingredients },
	};
}
