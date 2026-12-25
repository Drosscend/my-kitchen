import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { type RecipeSummary } from '~/lib/recipe_types';
import { search as searchItems } from '~/lib/search';

export type RecipeSort = 'createdAt' | 'updatedAt' | 'title' | 'duration';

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
	}
}

export function useRecipeFilter(recipes: RecipeSummary[]) {
	const { locale } = usePage().props;
	const [search, setSearch] = useState('');
	const [sort, setSort] = useState<RecipeSort>('createdAt');

	const filtered = searchItems(recipes, search, (recipe) => [recipe.title, ...recipe.ingredientNames]).toSorted(
		(a, b) => compare(a, b, { sort, locale }),
	);

	return { search, setSearch, sort, setSort, filtered };
}
