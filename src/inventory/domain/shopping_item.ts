import { Entity } from '#core/domain/entity';
import { capitalize } from '#core/text';
import { defaultState, type IngredientCategory, type IngredientState } from '#inventory/domain/catalog';
import { findCommonProduct } from '#inventory/domain/common_products';
import { findClosestProduct, findProduct } from '#inventory/domain/pantry_product';
import { ShoppingItemIdentifier } from '#inventory/domain/shopping_item_identifier';
import type { Locale } from '#core/domain/locale';
import type { HouseholdIdentifier } from '#households/domain/household_identifier';
import type { Amount } from '#inventory/domain/amount';
import type { PantryProduct } from '#inventory/domain/pantry_product';

/**
 * What the planned recipes lack. A member may answer with less, or by taking the item off the list, which holds until
 * the recipes need more.
 */
interface Need {
	amount: Amount | null;
	isAnswered: boolean;
}

/**
 * Buying less than what the recipes need takes a member who says so knowing it.
 */
export function amountToBuy(said: Amount | null, need: Need | null) {
	const isShort = said && need?.amount?.unit === said.unit && said.quantity < need.amount.quantity;

	return (isShort && !need?.isAnswered ? null : said) ?? need?.amount ?? null;
}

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
	/**
	 * A member or the pantry put it on the list, whatever the recipes need.
	 */
	isAsked: boolean;
	need: Need | null;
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

export type RemovedShoppingItem = Omit<ShoppingItemProperties, 'id' | 'householdId' | 'need'>;

type ShoppingItemChanges = Partial<Pick<ShoppingItemProperties, 'wanted' | 'taken' | 'category' | 'state'>>;

export interface ShoppingItemNotFoundError {
	type: 'shopping_item_not_found';
}

export interface NameFromPantryError {
	type: 'name_from_pantry';
}

export interface NameFromRecipeError {
	type: 'name_from_recipe';
}

type Product = Pick<PantryProduct, 'id' | 'name' | 'category' | 'state'>;

/**
 * The item that stands for a product: the one linked to it, else one of the same name.
 */
export function findListed<TItem extends Pick<ShoppingItem, 'ingredientId' | 'name' | 'state'>>(
	items: TItem[],
	{ productId, name, state }: { productId?: string; name: string; state?: IngredientState },
) {
	return (
		items.find(({ ingredientId }) => ingredientId !== null && ingredientId === productId) ??
		findProduct(items, name, state)
	);
}

/**
 * What the name of an item says of it. The state of a common product goes with its category: green beans asked for in a
 * can are no longer fresh. A product that is not common only takes the category of the closest one the household knows.
 */
function detailsOf(name: string, locale: Locale, products: Pick<PantryProduct, 'name' | 'category'>[]) {
	const common = findCommonProduct(name, locale);
	const category = (common ?? findClosestProduct(products, name))?.category;

	return category && { category, state: common?.state ?? defaultState(category) };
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

	get wanted() {
		return amountToBuy(this.props.wanted, this.props.need);
	}

	get askedAmount() {
		return this.props.wanted;
	}

	get isAsked() {
		return this.props.isAsked;
	}

	get need() {
		return this.props.need;
	}

	get isDeclined() {
		return this.props.need?.isAnswered === true && !this.props.isAsked && !this.props.taken;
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

	/**
	 * A planned recipe finds what it needs by its name: under another one, it would list it again.
	 */
	get renamingRefusal(): NameFromPantryError | NameFromRecipeError | null {
		if (this.props.ingredientId !== null) {
			return { type: 'name_from_pantry' };
		}

		return this.props.need ? { type: 'name_from_recipe' } : null;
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
			isAsked: true,
			need: null,
			createdAt: new Date(),
		});
	}

	static unlinked(
		householdId: HouseholdIdentifier,
		input: NewShoppingItem,
		locale: Locale,
		products: Pick<PantryProduct, 'name' | 'category'>[],
	) {
		const name = input.name.trim();
		const details = detailsOf(name, locale, products);
		const category = input.category ?? details?.category ?? 'other';

		return new ShoppingItem({
			id: ShoppingItemIdentifier.generate(),
			householdId,
			ingredientId: null,
			name: capitalize(name),
			category,
			state: input.state ?? (details?.category === category ? details.state : defaultState(category)),
			wanted: input.amount ?? null,
			taken: null,
			isAsked: true,
			need: null,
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
			isAsked: true,
			need: null,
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

	linkedTo({ id, name, category, state }: Product) {
		return new ShoppingItem({ ...this.props, ingredientId: id, name, category, state });
	}

	/**
	 * The new name brings its category and its state, unless nobody knows it, or a member chose those of the item.
	 */
	renamed(name: string, locale: Locale, products: Pick<PantryProduct, 'name' | 'category'>[]) {
		const { category, state } = detailsOf(this.name, locale, products) ?? {
			category: 'other',
			state: defaultState('other'),
		};

		const isChosen = category !== this.category || state !== this.state;
		const details = isChosen ? undefined : detailsOf(name, locale, products);

		return new ShoppingItem({ ...this.props, name: capitalize(name), ...details });
	}

	/**
	 * Asked for again: it leaves the basket, and gets a quantity if it had none.
	 */
	backToList(wanted: Amount | null = null) {
		return this.#asked({ wanted: this.props.wanted ?? wanted, taken: null });
	}

	/**
	 * What was declined comes back as it was before.
	 */
	broughtBack(
		{ wanted, taken, isAsked }: Pick<RemovedShoppingItem, 'wanted' | 'taken' | 'isAsked'>,
		isAnswered: boolean,
	) {
		const { need } = this.props;

		return new ShoppingItem({ ...this.props, wanted, taken, isAsked, need: need && { ...need, isAnswered } });
	}

	/**
	 * The product ran out: it is to buy again, even for no recipe.
	 */
	ranOut() {
		return this.#asked({});
	}

	/**
	 * Nobody asked for it but the recipes: it leaves the list with them.
	 */
	neededOnly(amount: Amount | null) {
		return new ShoppingItem({ ...this.props, isAsked: false }).needing(amount);
	}

	needing(amount: Amount | null) {
		const { need } = this.props;

		const isMore =
			amount !== null &&
			need?.amount !== null &&
			need?.amount.unit === amount.unit &&
			amount.quantity > need.amount.quantity;

		return new ShoppingItem({
			...this.props,
			need: { amount, isAnswered: need?.isAnswered === true && !isMore },
		});
	}

	withoutNeed() {
		return new ShoppingItem({ ...this.props, need: null });
	}

	/**
	 * Without it, the recipes would put back at once what a member takes off the list.
	 */
	declined() {
		const { need } = this.props;

		return new ShoppingItem({
			...this.props,
			isAsked: false,
			wanted: null,
			taken: null,
			need: need && { ...need, isAnswered: true },
		});
	}

	#asked(changes: Partial<ShoppingItemProperties>) {
		const { need } = this.props;

		return new ShoppingItem({
			...this.props,
			isAsked: true,
			need: need && { ...need, isAnswered: false },
			...changes,
		});
	}

	/**
	 * The pantry decides the category and state of a linked item.
	 */
	with({ wanted, taken, ...details }: ShoppingItemChanges) {
		const { category, state } = this.props.ingredientId === null ? details : {};
		const { need } = this.props;

		return new ShoppingItem({
			...this.props,
			wanted: wanted === undefined ? this.props.wanted : wanted,
			isAsked: this.props.isAsked || Boolean(wanted),
			need: need && { ...need, isAnswered: wanted === undefined ? need.isAnswered : wanted !== null },
			taken: taken === undefined ? this.props.taken : taken,
			category: category ?? this.props.category,
			state: state ?? (category && category !== this.props.category ? defaultState(category) : this.props.state),
		});
	}
}
