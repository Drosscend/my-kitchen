import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { type Ingredient } from '~/lib/catalog';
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

export type SortField = 'name' | 'quantity' | 'category' | 'expiry' | 'updatedAt';

const DEFAULT_FILTERS: InventoryFilters = {
	search: '',
	category: 'all',
	state: 'all',
	lowStockOnly: false,
	perishableOnly: false,
	expiringOnly: false,
};

const DESCENDING: SortField[] = ['updatedAt'];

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

function compare(
	a: Ingredient,
	b: Ingredient,
	{ field, locale, categoryOf }: { field: SortField; locale: string; categoryOf: (ingredient: Ingredient) => string },
) {
	switch (field) {
		case 'name':
			return a.name.localeCompare(b.name, locale);
		case 'quantity':
			return a.quantity - b.quantity;
		case 'category':
			return categoryOf(a).localeCompare(categoryOf(b), locale);
		case 'expiry':
			return expiryRank(a) - expiryRank(b) || (a.expiresOn ?? '').localeCompare(b.expiresOn ?? '');
		case 'updatedAt':
			return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
	}
}

export function useInventoryFilter(ingredients: Ingredient[]) {
	const t = useTranslate();
	const { locale } = usePage().props;
	const categoryOf = ({ category }: Ingredient) => t(`catalog.categories.${category}`);
	const [filters, setFilters] = useState(DEFAULT_FILTERS);
	const [sort, setSort] = useState<SortField>('name');

	const filtered = search(ingredients, filters.search, (ingredient) => [ingredient.name])
		.filter((ingredient) => filters.category === 'all' || ingredient.category === filters.category)
		.filter((ingredient) => filters.state === 'all' || ingredient.state === filters.state)
		.filter((ingredient) => !filters.lowStockOnly || ingredient.isLowStock)
		.filter((ingredient) => !filters.perishableOnly || ingredient.isPerishable)
		.filter((ingredient) => !filters.expiringOnly || ingredient.isUrgent)
		.sort((a, b) => (DESCENDING.includes(sort) ? -1 : 1) * compare(a, b, { field: sort, locale, categoryOf }));

	function updateFilters(changes: Partial<InventoryFilters>) {
		setFilters((current) => ({ ...current, ...changes }));
	}

	return {
		filters,
		sort,
		filtered,
		hasActiveFilters: JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS),
		updateFilters,
		setSort,
		resetFilters: () => setFilters(DEFAULT_FILTERS),
	};
}
