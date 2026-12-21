import { householdErrorMessages } from '#app/households/error_messages';
import type { HouseholdNotFoundError } from '#households/domain/household';
import type { InvalidRecipeError, RecipeNotFoundError } from '#recipes/domain/recipe';

const reasons = {
	no_content: 'elle n’a ni ingrédient ni étape',
	duplicate_ref: 'deux ingrédients ou deux étapes portent le même id',
} satisfies Record<InvalidRecipeError['reason'], string>;

export const recipeErrorMessages = {
	household_not_found: householdErrorMessages.household_not_found,
	recipe_not_found: 'Recette introuvable',
	ingredients_changed: 'Les ingrédients de la recette ont changé, choisis-les à nouveau',
} as const;

export function recipeRefusal(error: HouseholdNotFoundError | RecipeNotFoundError | InvalidRecipeError) {
	return error.type === 'invalid_recipe'
		? `Recette invalide : ${reasons[error.reason]}`
		: recipeErrorMessages[error.type];
}
