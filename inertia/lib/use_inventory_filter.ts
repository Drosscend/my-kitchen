import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { readableUnit } from '#core/quantity';
import { type Ingredient } from '~/lib/catalog';
import { useQuantityFormat } from '~/lib/quantities';
import { search } from '~/lib/search';
import { useTranslate } from '~/lib/translate';

export interface InventoryFilters {
	search: string;
	category: string;
	state: string;
	lowStockOnly: boolean;
	perishableOnly: boolean;
	expiringOnly: boolean;
}

export type SortField = 'name' | 'quantity' | 'unit' | 'category' | 'state' | 'expiry' | 'price' | 'updatedAt';

export interface InventorySort {
	field: SortField;
	isDescending: boolean;
}

const DEFAULT_FILTERS: InventoryFilters = {
	search: '',
	category: 'all',
	state: 'all',
	lowStockOnly: false,
	perishableOnly: false,
	expiringOnly: false,
};

const UNIT_ORDER: Ingredient['unit'][] = ['g', 'mL', 'piece'];

/**
 * Freezing suspends expiry: a frozen ingredient keeps its printed date, often long past, yet comes after every running
 * one.
 */
function expiryRank(ingredient: Ingredient) {
	if (ingredient.expiresOn === null) {
		return 2;
	}

	return ingredient.expiryStatus === 'none' ? 1 : 0;
}

/**
 * The groups that keep their order in both directions: only amounts of the same kind compare, and what has no value
 * stays at the end.
 */
function rankOf(ingredient: Ingredient, field: SortField) {
	switch (field) {
		case 'quantity':
			return UNIT_ORDER.indexOf(ingredient.unit);
		case 'price':
			return ingredient.price === null ? UNIT_ORDER.length : UNIT_ORDER.indexOf(ingredient.price.unit);
		case 'expiry':
			return expiryRank(ingredient);
		default:
			return 0;
	}
}

function compare(
	a: Ingredient,
	b: Ingredient,
	{
		field,
		locale,
		labelOf,
	}: {
		field: SortField;
		locale: string;
		labelOf: (ingredient: Ingredient, field: 'unit' | 'category' | 'state') => string;
	},
) {
	switch (field) {
		case 'name':
			return a.name.localeCompare(b.name, locale);
		case 'quantity':
			return a.quantity - b.quantity;
		case 'unit':
		case 'category':
		case 'state':
			return labelOf(a, field).localeCompare(labelOf(b, field), locale);
		case 'expiry':
			return (a.expiresOn ?? '').localeCompare(b.expiresOn ?? '');
		case 'price':
			return (a.price?.cents ?? 0) - (b.price?.cents ?? 0);
		case 'updatedAt':
			return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
	}
}

export function useInventoryFilter(ingredients: Ingredient[]) {
	const t = useTranslate();
	const { locale } = usePage().props;
	const { unitLabel } = useQuantityFormat();
	const [filters, setFilters] = useState(DEFAULT_FILTERS);
	const [sort, setSort] = useState<InventorySort>({ field: 'name', isDescending: false });

	function labelOf(ingredient: Ingredient, field: 'unit' | 'category' | 'state') {
		switch (field) {
			case 'unit': {
				const { unit } = readableUnit(ingredient.quantity, ingredient.unit, locale);

				return unitLabel({ ...ingredient, unit }, 1);
			}

			case 'category':
				return t(`catalog.categories.${ingredient.category}`);
			case 'state':
				return t(`catalog.states.${ingredient.state}`);
		}
	}

	const filtered = search(ingredients, filters.search, (ingredient) => [ingredient.name])
		.filter((ingredient) => filters.category === 'all' || ingredient.category === filters.category)
		.filter((ingredient) => filters.state === 'all' || ingredient.state === filters.state)
		.filter((ingredient) => !filters.lowStockOnly || ingredient.isLowStock)
		.filter((ingredient) => !filters.perishableOnly || ingredient.isPerishable)
		.filter((ingredient) => !filters.expiringOnly || ingredient.isUrgent)
		.toSorted(
			(a, b) =>
				rankOf(a, sort.field) - rankOf(b, sort.field) ||
				(sort.isDescending ? -1 : 1) * compare(a, b, { field: sort.field, locale, labelOf }),
		);

	function updateFilters(changes: Partial<InventoryFilters>) {
		setFilters((current) => ({ ...current, ...changes }));
	}

	function sortBy(field: SortField) {
		setSort((current) => ({
			field,
			isDescending: current.field === field ? !current.isDescending : field === 'updatedAt',
		}));
	}

	return {
		filters,
		sort,
		filtered,
		hasActiveFilters: JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS),
		updateFilters,
		sortBy,
		resetFilters: () => setFilters(DEFAULT_FILTERS),
	};
}
