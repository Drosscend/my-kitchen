import { Entity } from '#core/domain/entity';
import { ok, type Result } from '#core/result';
import { capitalize } from '#core/text';
import { changedAmount, type Amount, type InvalidPackError } from '#inventory/domain/amount';
import { defaultState, type IngredientCategory, type IngredientState } from '#inventory/domain/catalog';
import { findCommonProduct } from '#inventory/domain/common_products';
import { batchAmount } from '#inventory/domain/ingredient';
import { ShoppingItemIdentifier } from '#inventory/domain/shopping_item_identifier';
import type { Locale } from '#core/domain/locale';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { PantryProduct } from '#inventory/domain/pantry_product';

interface ShoppingItemProperties extends Amount {
	id: ShoppingItemIdentifier;
	householdId: HouseholdIdentifier;
	/**
	 * Null for something the pantry does not know. A linked item takes its name, category and state from its ingredient.
	 */
	ingredientId: string | null;
	name: string;
	category: IngredientCategory;
	state: IngredientState;
	isInBasket: boolean;
	createdAt: Date;
}

export interface NewShoppingItem {
	name: string;
	amount?: Amount;
	category?: IngredientCategory;
	state?: IngredientState;
}

export type RemovedShoppingItem = Omit<ShoppingItemProperties, 'id' | 'householdId'>;

type ShoppingItemChanges = Partial<Pick<ShoppingItemProperties, keyof Amount | 'category' | 'state' | 'isInBasket'>>;

export interface ShoppingItemNotFoundError {
	type: 'shopping_item_not_found';
}

type Product = Pick<
	PantryProduct,
	'id' | 'name' | 'unit' | 'category' | 'state' | 'lowStockThreshold' | 'lastBatchQuantity' | 'lastPack'
>;

/**
 * What was bought last, or enough whole packs to pass the threshold.
 */
function usualAmount({ unit, lastBatchQuantity, lowStockThreshold, lastPack }: Product): Amount {
	const size = unit === 'piece' ? null : lastPack.size;
	const smallest = size ?? (unit === 'piece' ? 1 : 500);
	const watched = size === null ? lowStockThreshold : Math.ceil(lowStockThreshold / size) * size;

	return batchAmount({ ...lastPack, quantity: lastBatchQuantity || watched || smallest }, unit);
}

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

	get quantity() {
		return this.props.quantity;
	}

	get unit() {
		return this.props.unit;
	}

	get container() {
		return this.props.container;
	}

	get size() {
		return this.props.size;
	}

	get amount(): Amount {
		const { quantity, unit, container, size } = this.props;

		return { quantity, unit, container, size };
	}

	get category() {
		return this.props.category;
	}

	get state() {
		return this.props.state;
	}

	get isInBasket() {
		return this.props.isInBasket;
	}

	get createdAt() {
		return this.props.createdAt;
	}

	static create(properties: ShoppingItemProperties) {
		return new ShoppingItem(properties);
	}

	/**
	 * An amount the pantry counts otherwise, three onions kept in grams, gives way to the usual one.
	 */
	static forProduct(householdId: HouseholdIdentifier, product: Product, amount?: Amount) {
		return new ShoppingItem({
			id: ShoppingItemIdentifier.generate(),
			householdId,
			ingredientId: product.id,
			name: product.name,
			...(amount?.unit === product.unit ? amount : usualAmount(product)),
			category: product.category,
			state: product.state,
			isInBasket: false,
			createdAt: new Date(),
		});
	}

	/**
	 * The state of a common product goes with its category: green beans asked for in a can are no longer fresh.
	 */
	static unlinked(householdId: HouseholdIdentifier, input: NewShoppingItem, locale: Locale) {
		const name = input.name.trim();
		const common = findCommonProduct(name, locale);
		const amount = input.amount ?? common;
		const category = input.category ?? common?.category ?? 'other';

		return new ShoppingItem({
			id: ShoppingItemIdentifier.generate(),
			householdId,
			ingredientId: null,
			name: capitalize(name),
			quantity: amount?.quantity ?? 1,
			unit: amount?.unit ?? 'piece',
			container: amount?.container ?? null,
			size: amount?.size ?? null,
			category,
			state: input.state ?? (common?.category === category ? common.state : defaultState(category)),
			isInBasket: false,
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

	backToList() {
		return new ShoppingItem({ ...this.props, isInBasket: false });
	}

	/**
	 * The pantry decides the category and state of a linked item.
	 */
	with({
		quantity,
		unit,
		container,
		size,
		isInBasket,
		...details
	}: ShoppingItemChanges): Result<ShoppingItem, InvalidPackError> {
		const { category, state } = this.props.ingredientId === null ? details : {};
		const amount = changedAmount(this.amount, { quantity, unit, container, size });

		if (!amount.ok) {
			return amount;
		}

		return ok(
			new ShoppingItem({
				...this.props,
				...amount.value,
				category: category ?? this.props.category,
				state: state ?? (category && category !== this.props.category ? defaultState(category) : this.props.state),
				isInBasket: isInBasket ?? this.props.isInBasket,
			}),
		);
	}
}
