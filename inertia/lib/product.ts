import { findByName, nameRecognizer, normalizeText } from '#core/text';
import { type CommonProduct, type Ingredient } from '~/lib/catalog';
import { search } from './search.js';

export interface Product {
	name: string;
	category: string;
	state: string;
	unit: string;
	quantity: number | null;
	expiryKind: string | null;
	ingredient: Ingredient | null;
}

function findIngredient(ingredients: Ingredient[], name: string, state: string) {
	return findByName(
		ingredients.filter((ingredient) => ingredient.state === state),
		name,
	);
}

function toProduct(ingredient: Ingredient, recognize: (name: string) => CommonProduct | undefined): Product {
	return {
		name: ingredient.name,
		category: ingredient.category,
		state: ingredient.state,
		unit: ingredient.unit,
		quantity: ingredient.lastBatchQuantity,
		expiryKind: recognize(ingredient.name)?.expiryKind ?? null,
		ingredient,
	};
}

export function suggestProducts(name: string, ingredients: Ingredient[], commonProducts: CommonProduct[]): Product[] {
	if (!normalizeText(name)) {
		return [];
	}

	const recognize = nameRecognizer(commonProducts);

	return [
		...search(ingredients, name, (ingredient) => [ingredient.name])
			.slice(0, 4)
			.map((ingredient) => toProduct(ingredient, recognize)),
		...search(commonProducts, name, (product) => [product.name, ...product.aliases])
			.filter((product) => !findIngredient(ingredients, product.name, product.state))
			.map((product) => ({ ...product, ingredient: null })),
	].slice(0, 5);
}

export function recognizeProduct(name: string, ingredients: Ingredient[], commonProducts: CommonProduct[]): Product {
	const recognize = nameRecognizer(commonProducts);
	const common = recognize(name);
	const ingredient = findIngredient(ingredients, name, common?.state ?? 'fresh') ?? findByName(ingredients, name);

	if (ingredient) {
		return toProduct(ingredient, recognize);
	}

	return {
		category: '',
		state: 'fresh',
		unit: 'piece',
		quantity: null,
		expiryKind: null,
		...common,
		name: name.trim(),
		ingredient: null,
	};
}

/**
 * Frozen butter and fresh butter are two lines of the pantry.
 */
export function inState(
	product: Product,
	state: string,
	ingredients: Ingredient[],
	commonProducts: CommonProduct[],
): Product {
	const ingredient = findIngredient(ingredients, product.name, state);

	return ingredient ? toProduct(ingredient, nameRecognizer(commonProducts)) : { ...product, state, ingredient: null };
}
