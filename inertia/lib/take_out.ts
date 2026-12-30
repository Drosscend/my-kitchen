import { roundQuantity } from '#core/quantity';
import { type Amount } from '~/lib/amount_choice';
import { type RecipePantryIngredient } from '~/lib/shopping_types';

/**
 * What can leave the pantry: spoons and pinches stay out of it, and so does what it does not hold.
 */
export function takeable(ingredients: RecipePantryIngredient[]) {
	return ingredients.flatMap(({ ref, name, product, used, isMeasured, isSuggested }) =>
		product && product.quantity > 0 && isMeasured ? [{ ref, name, product, used, isSuggested }] : [],
	);
}

/**
 * Nobody weighs half a gram.
 */
export function forServings(used: Amount, servings: number, baseServings: number): Amount {
	const quantity = (used.quantity * servings) / baseServings;

	return {
		...used,
		quantity: used.unit !== 'piece' && quantity >= 10 ? Math.round(quantity) : roundQuantity(quantity),
	};
}
