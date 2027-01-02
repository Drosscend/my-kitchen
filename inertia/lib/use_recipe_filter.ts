import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import { type RecipeSummary } from '~/lib/recipe_types';
import { search as searchItems } from '~/lib/search';

export type RecipeSort = 'createdAt' | 'updatedAt' | 'title' | 'duration' | 'missing';

function time(date: RecipeSummary['createdAt']) {
	return new Date(date).getTime();
}

function compare(a: RecipeSummary, b: RecipeSummary, { sort, locale }: { sort: RecipeSort; locale: string }) {
	switch (sort) {
		case 'createdAt':
			return time(b.createdAt) - time(a.createdAt);
		case 'updatedAt':
			return time(b.updatedAt) - time(a.updatedAt);
		case 'title':
			return a.title.localeCompare(b.title, locale);
		case 'duration':
			return (a.timerSeconds || Infinity) - (b.timerSeconds || Infinity);
		case 'missing':
			return a.missingCount - b.missingCount || time(b.createdAt) - time(a.createdAt);
	}
}

export function useRecipeFilter(recipes: RecipeSummary[]) {
	const { locale } = usePage().props;
	const [search, setSearch] = useState('');
	const [settledSearch] = useDebounce(search, 200);
	const [sort, setSort] = useState<RecipeSort>('createdAt');
	const [isReadyOnly, setReadyOnly] = useState(false);
	const ready = recipes.filter(({ missingCount }) => missingCount === 0);

	const filtered = searchItems(isReadyOnly ? ready : recipes, settledSearch, (recipe) => [
		recipe.title,
		...recipe.ingredientNames,
	]).toSorted((a, b) => compare(a, b, { sort, locale }));

	return { search, setSearch, sort, setSort, isReadyOnly, setReadyOnly, readyCount: ready.length, filtered };
}
