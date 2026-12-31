import { roundQuantity } from '#core/quantity';
import { isSameName } from '#core/text';
import { addAmounts, type Amount } from '#inventory/domain/amount';
import { quantityInUnit } from '#inventory/domain/ingredient';
import { isTapWater, plainName, type ProductMatcher } from '#inventory/domain/product_match';
import { findListed } from '#inventory/domain/shopping_item';
import { recipeAmount } from '#recipes/domain/recipe_amount';
import type { PantryProduct } from '#inventory/domain/pantry_product';
import type { ShoppingItemView } from '#inventory/queries/shopping_list_query';
import type { RecipeIngredientProperties } from '#recipes/domain/recipe';

/**
 * What the pantry holds of each ingredient, of one recipe or of several cooked together. Those that name the same
 * product need all their amounts.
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
		const lacking = product ? roundQuantity((needed.get(product.id) ?? 0) - product.quantity) : 0;
		const isStocked = product && product.quantity > 0 && lacking <= 0;

		return { ...match, lacking, isMissing: product ? !isStocked : !isTapWater(ingredient.name) };
	});
}

type PantryMatch = ReturnType<typeof matchPantry>[number];

export interface MissingProduct {
	product: PantryProduct | null;
	name: string;
	/**
	 * Null when the recipes only say spoons or pinches.
	 */
	amount: Amount | null;
}

/**
 * Nobody buys half an onion.
 */
function purchase(amount: Amount) {
	return amount.unit === 'piece' ? { ...amount, quantity: Math.ceil(amount.quantity) } : amount;
}

export function missingProducts(matches: PantryMatch[]): MissingProduct[] {
	const missing: MissingProduct[] = [];

	for (const { ingredient, product = null, amount, lacking, isMissing } of matches) {
		if (!isMissing) {
			continue;
		}

		const name = plainName(ingredient.name).slice(0, 100);

		const same = missing.find((entry) =>
			product ? entry.product === product : !entry.product && isSameName(entry.name, name),
		);

		const said = addAmounts(same?.amount ?? undefined, amount ?? undefined) ?? null;

		const counted: Amount | null =
			product && lacking > 0
				? {
						quantity: lacking,
						unit: product.unit,
						container: product.unit === 'piece' ? product.lastPack.container : null,
						size: null,
					}
				: said;

		if (same) {
			same.amount = counted;
		} else {
			missing.push({ product, name: product?.name ?? name, amount: counted });
		}
	}

	return missing.map((entry) => ({ ...entry, amount: entry.amount && purchase(entry.amount) }));
}

/**
 * The item of the shopping list that stands for an ingredient.
 */
export function listedItem(items: ShoppingItemView[], { product, ingredient }: PantryMatch) {
	return findListed(items, {
		productId: product?.id,
		name: product?.name ?? plainName(ingredient.name),
		state: product?.state,
	});
}
