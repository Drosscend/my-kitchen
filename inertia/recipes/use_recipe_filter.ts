import { useState } from 'react'
import { type RecipeSummary } from '~/recipes/types'
import { search as searchItems } from '~/search'

export type RecipeSort = 'createdAt' | 'updatedAt' | 'title' | 'duration'

function time(date: RecipeSummary['createdAt']) {
  return new Date(date).getTime()
}

function compare(a: RecipeSummary, b: RecipeSummary, sort: RecipeSort) {
  switch (sort) {
    case 'createdAt':
      return time(b.createdAt) - time(a.createdAt)
    case 'updatedAt':
      return time(b.updatedAt) - time(a.updatedAt)
    case 'title':
      return a.title.localeCompare(b.title, 'fr')
    case 'duration':
      return (a.timerSeconds || Infinity) - (b.timerSeconds || Infinity)
  }
}

/**
 * The search matches the title and the ingredient names.
 */
export function useRecipeFilter(recipes: RecipeSummary[]) {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<RecipeSort>('createdAt')

  const filtered = searchItems(recipes, search, (recipe) => [
    recipe.title,
    ...recipe.ingredientNames,
  ]).toSorted((a, b) => compare(a, b, sort))

  return { search, setSearch, sort, setSort, filtered }
}
