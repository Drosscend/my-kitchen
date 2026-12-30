import { findByName, nameRecognizer, normalizeText } from '#core/text';
import { type Amount } from '~/lib/amount_choice';
import { type CommonProduct, type Ingredient } from '~/lib/catalog';
import { search } from './search.js';

export interface Product {
	name: string;
	category: string;
	state: string;
	amount: Amount;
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
		amount: ingredient.lastAmount ?? {
			quantity: ingredient.unit === 'piece' ? 1 : 500,
			unit: ingredient.unit,
			container: ingredient.container,
			size: null,
		},
		expiryKind: recognize(ingredient.name)?.expiryKind ?? null,
		ingredient,
	};
}

function fromCommon({ name, category, state, expiryKind, quantity, unit, container, size }: CommonProduct): Product {
	return { name, category, state, expiryKind, amount: { quantity, unit, container, size }, ingredient: null };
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
			.map(fromCommon),
	].slice(0, 5);
}

export function recognizeProduct(name: string, ingredients: Ingredient[], commonProducts: CommonProduct[]): Product {
	const recognize = nameRecognizer(commonProducts);
	const common = recognize(name);
	const ingredient = findIngredient(ingredients, name, common?.state ?? 'fresh') ?? findByName(ingredients, name);

	if (ingredient) {
		return toProduct(ingredient, recognize);
	}

	if (common) {
		return { ...fromCommon(common), name: name.trim() };
	}

	return {
		name: name.trim(),
		category: '',
		state: 'fresh',
		amount: { quantity: 1, unit: 'piece', container: null, size: null },
		expiryKind: null,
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
