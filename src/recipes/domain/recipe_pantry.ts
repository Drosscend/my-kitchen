import { roundQuantity } from '#core/quantity';
import { quantityInUnit } from '#inventory/domain/ingredient';
import { isTapWater, type ProductMatcher } from '#inventory/domain/product_match';
import { recipeAmount } from '#recipes/domain/recipe_amount';
import type { RecipeIngredientProperties } from '#recipes/domain/recipe';

/**
 * What the pantry holds of each ingredient of a recipe. One that names the same product twice needs both amounts.
 */
export function matchPantry(ingredients: RecipeIngredientProperties[], matcher: ProductMatcher) {
	const matched = ingredients.map((ingredient) => {
		const known = matcher.withId(ingredient.ingredientId) ?? matcher.named(ingredient.name);
		const product = known ?? matcher.suggested(ingredient.name);
		const amount = recipeAmount(ingredient.amount, ingredient.unit);
		const quantity = amount && product ? quantityInUnit(amount, product.unit, product.lastPack) : null;

		return { ingredient, product, amount, quantity, isSuggested: !known && product !== undefined };
	});

	const needed = new Map<string, number>();

	for (const { product, quantity } of matched) {
		if (product && quantity) {
			needed.set(product.id, roundQuantity((needed.get(product.id) ?? 0) + quantity));
		}
	}

	return matched.map((match) => {
		const { product, ingredient } = match;
		const isStocked = product && product.quantity > 0 && product.quantity >= (needed.get(product.id) ?? 0);

		return { ...match, isMissing: product ? !isStocked : !isTapWater(ingredient.name) };
	});
}
