import { findByName, normalizeText } from '#core/text';
import { type Amount } from '~/lib/amount_choice';
import { type CommonProduct, type Ingredient } from '~/lib/catalog';
import { search } from './search.js';

export interface Product {
	name: string;
	category: string;
	state: string;
	amount: Amount;
	ingredient: Ingredient | null;
}

function findIngredient(ingredients: Ingredient[], name: string, state: string) {
	return findByName(
		ingredients.filter((ingredient) => ingredient.state === state),
		name,
	);
}

function toProduct(ingredient: Ingredient): Product {
	return {
		name: ingredient.name,
		category: ingredient.category,
		state: ingredient.state,
		amount: ingredient.usualAmount,
		ingredient,
	};
}

function fromCommon({ name, category, state, quantity, unit, container, size }: CommonProduct): Product {
	return { name, category, state, amount: { quantity, unit, container, size }, ingredient: null };
}

export function suggestProducts(name: string, ingredients: Ingredient[], commonProducts: CommonProduct[]): Product[] {
	if (!normalizeText(name)) {
		return [];
	}

	return [
		...search(ingredients, name, (ingredient) => [ingredient.name])
			.slice(0, 4)
			.map((ingredient) => toProduct(ingredient)),
		...search(commonProducts, name, (product) => [product.name, ...product.aliases])
			.filter((product) => !findIngredient(ingredients, product.name, product.state))
			.map(fromCommon),
	].slice(0, 5);
}

/**
 * What the pantry already holds under this name, the fresh one first.
 */
export function findStocked(name: string, ingredients: Ingredient[]): Product | null {
	const ingredient = findIngredient(ingredients, name, 'fresh') ?? findByName(ingredients, name);

	return ingredient ? toProduct(ingredient) : null;
}

/**
 * Without a category when nothing tells where the name goes: the person chooses it.
 */
export function newProduct(name: string, filed: Pick<Product, 'category' | 'state' | 'amount'> | null): Product {
	return {
		name: name.trim(),
		category: filed?.category ?? '',
		state: filed?.state ?? 'fresh',
		amount: filed?.amount ?? { quantity: 1, unit: 'piece', container: null, size: null },
		ingredient: null,
	};
}

/**
 * Frozen butter and fresh butter are two lines of the pantry.
 */
export function inState(product: Product, state: string, ingredients: Ingredient[]): Product {
	const ingredient = findIngredient(ingredients, product.name, state);

	return ingredient ? toProduct(ingredient) : { ...product, state, ingredient: null };
}
