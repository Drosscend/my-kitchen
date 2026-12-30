import { Entity } from '#core/domain/entity';
import { capitalize } from '#core/text';
import { defaultState, type IngredientCategory, type IngredientState } from '#inventory/domain/catalog';
import { findCommonProduct } from '#inventory/domain/common_products';
import { ShoppingItemIdentifier } from '#inventory/domain/shopping_item_identifier';
import type { Locale } from '#core/domain/locale';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { Amount } from '#inventory/domain/amount';
import type { PantryProduct } from '#inventory/domain/pantry_product';

interface ShoppingItemProperties {
	id: ShoppingItemIdentifier;
	householdId: HouseholdIdentifier;
	/**
	 * Null for something the pantry does not know. A linked item takes its name, category and state from its ingredient.
	 */
	ingredientId: string | null;
	name: string;
	category: IngredientCategory;
	state: IngredientState;
	/**
	 * Null until somebody says how much: the list never guesses.
	 */
	wanted: Amount | null;
	/**
	 * What went in the basket, null while the item is still to buy.
	 */
	taken: Amount | null;
	createdAt: Date;
}

export interface NewShoppingItem {
	name: string;
	amount?: Amount;
	category?: IngredientCategory;
	state?: IngredientState;
}

/**
 * Nobody said how much was taken.
 */
export interface MissingQuantityError {
	type: 'missing_quantity';
	name: string;
}

export type RemovedShoppingItem = Omit<ShoppingItemProperties, 'id' | 'householdId'>;

type ShoppingItemChanges = Partial<Pick<ShoppingItemProperties, 'wanted' | 'taken' | 'category' | 'state'>>;

export interface ShoppingItemNotFoundError {
	type: 'shopping_item_not_found';
}

type Product = Pick<PantryProduct, 'id' | 'name' | 'category' | 'state'>;

export class ShoppingItem extends Entity<ShoppingItemProperties> {
	get id() {
		return this.getIdentifier().toString();
	}

	get householdId() {
		return this.props.householdId;
	}

	get ingredientId() {
		return this.props.ingredientId;
	}

	get name() {
		return this.props.name;
	}

	get wanted() {
		return this.props.wanted;
	}

	get taken() {
		return this.props.taken;
	}

	get category() {
		return this.props.category;
	}

	get state() {
		return this.props.state;
	}

	get createdAt() {
		return this.props.createdAt;
	}

	static create(properties: ShoppingItemProperties) {
		return new ShoppingItem(properties);
	}

	static forProduct(householdId: HouseholdIdentifier, product: Product, wanted: Amount | null = null) {
		return new ShoppingItem({
			id: ShoppingItemIdentifier.generate(),
			householdId,
			ingredientId: product.id,
			name: product.name,
			category: product.category,
			state: product.state,
			wanted,
			taken: null,
			createdAt: new Date(),
		});
	}

	/**
	 * The state of a common product goes with its category: green beans asked for in a can are no longer fresh.
	 */
	static unlinked(householdId: HouseholdIdentifier, input: NewShoppingItem, locale: Locale) {
		const name = input.name.trim();
		const common = findCommonProduct(name, locale);
		const category = input.category ?? common?.category ?? 'other';

		return new ShoppingItem({
			id: ShoppingItemIdentifier.generate(),
			householdId,
			ingredientId: null,
			name: capitalize(name),
			category,
			state: input.state ?? (common?.category === category ? common.state : defaultState(category)),
			wanted: input.amount ?? null,
			taken: null,
			createdAt: new Date(),
		});
	}

	/**
	 * An item whose ingredient is gone keeps its own copy.
	 */
	static restored(householdId: HouseholdIdentifier, removed: RemovedShoppingItem, product?: Product) {
		return new ShoppingItem({
			...removed,
			id: ShoppingItemIdentifier.generate(),
			householdId,
			...(product
				? {
						ingredientId: product.id,
						name: product.name,
						category: product.category,
						state: product.state,
					}
				: { ingredientId: null }),
		});
	}

	/**
	 * Asked for again: it leaves the basket, and gets a quantity if it had none.
	 */
	backToList(wanted: Amount | null = null) {
		return new ShoppingItem({ ...this.props, wanted: this.props.wanted ?? wanted, taken: null });
	}

	/**
	 * The pantry decides the category and state of a linked item.
	 */
	with({ wanted, taken, ...details }: ShoppingItemChanges) {
		const { category, state } = this.props.ingredientId === null ? details : {};

		return new ShoppingItem({
			...this.props,
			wanted: wanted === undefined ? this.props.wanted : wanted,
			taken: taken === undefined ? this.props.taken : taken,
			category: category ?? this.props.category,
			state: state ?? (category && category !== this.props.category ? defaultState(category) : this.props.state),
		});
	}
}
