import { Entity } from '#core/domain/entity';
import { roundQuantity } from '#core/quantity';
import { capitalize } from '#core/text';
import { defaultState, stateOf, type IngredientCategory, type IngredientState } from '#inventory/domain/catalog';
import { quantityInUnit, shortageOf, type Ingredient } from '#inventory/domain/ingredient';
import { fileProduct, findProduct } from '#inventory/domain/pantry_product';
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
 * Buying less than what the recipes need takes a member who says so knowing it. An amount nobody said is what the
 * stock lacks, unless the recipes need more.
 */
export function amountToBuy({
	wanted,
	askedBy,
	need,
	shortage,
}: Pick<ShoppingItemProperties, 'wanted' | 'askedBy' | 'need' | 'shortage'>) {
	const needed = need?.amount ?? null;
	const isShort = wanted && needed?.unit === wanted.unit && wanted.quantity < needed.quantity;

	if (wanted && (!isShort || need?.isAnswered)) {
		return wanted;
	}

	if (!askedBy || !shortage) {
		return needed;
	}

	return needed && (needed.unit !== shortage.unit || needed.quantity >= shortage.quantity) ? needed : shortage;
}

export const ASKER_VALUES = ['member', 'pantry'] as const;

type Asker = (typeof ASKER_VALUES)[number];

export function parseAsker(value: string | null): Asker | null {
	const asker = ASKER_VALUES.find((candidate) => candidate === value);

	if (value !== null && !asker) {
		throw new Error(`Invalid asker persisted: ${value}`);
	}

	return asker ?? null;
}

/**
 * Something bought, a count put right, or a removed batch put back.
 */
export type RestockReason = 'purchase' | 'correction' | 'undo';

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
	 * Null until a member says how much.
	 */
	wanted: Amount | null;
	/**
	 * What its ingredient lacks to be back at its threshold, read from the stock and never stored.
	 */
	shortage: Amount | null;
	/**
	 * What went in the basket, null while the item is still to buy.
	 */
	taken: Amount | null;
	/**
	 * Who put it on the list, whatever the recipes need: null when only they want it.
	 */
	askedBy: Asker | null;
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

export type RemovedShoppingItem = Omit<ShoppingItemProperties, 'id' | 'householdId' | 'need' | 'shortage'>;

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

type Product = Pick<
	PantryProduct,
	'id' | 'name' | 'category' | 'state' | 'quantity' | 'unit' | 'lowStockThreshold' | 'lastPack'
>;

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
		return amountToBuy(this.props);
	}

	get askedAmount() {
		return this.props.wanted;
	}

	get askedBy() {
		return this.props.askedBy;
	}

	get need() {
		return this.props.need;
	}

	get isDeclined() {
		return this.props.need?.isAnswered === true && !this.props.askedBy && !this.props.taken;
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

	static forProduct(
		householdId: HouseholdIdentifier,
		product: Product,
		askedBy: Asker | null,
		wanted: Amount | null = null,
	) {
		return new ShoppingItem({
			id: ShoppingItemIdentifier.generate(),
			householdId,
			ingredientId: product.id,
			name: product.name,
			category: product.category,
			state: product.state,
			wanted,
			shortage: shortageOf(product),
			taken: null,
			askedBy,
			need: null,
			createdAt: new Date(),
		});
	}

	/**
	 * The state of a known product goes with its category: green beans asked for in a can are no longer fresh.
	 */
	static unlinked(
		householdId: HouseholdIdentifier,
		input: NewShoppingItem,
		locale: Locale,
		products: Pick<PantryProduct, 'name' | 'category'>[],
	) {
		const name = input.name.trim();
		const filed = fileProduct(name, locale, products);
		const category = input.category ?? filed?.category ?? 'other';

		return new ShoppingItem({
			id: ShoppingItemIdentifier.generate(),
			householdId,
			ingredientId: null,
			name: capitalize(name),
			category,
			state: stateOf(category, input.state ?? (filed?.category === category ? filed.state : undefined)),
			wanted: input.amount ?? null,
			shortage: null,
			taken: null,
			askedBy: 'member',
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
			askedBy: removed.askedBy ?? 'member',
			need: null,
			shortage: product ? shortageOf(product) : null,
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

	linkedTo(product: Product) {
		const { id, name, category, state } = product;

		return new ShoppingItem({
			...this.props,
			ingredientId: id,
			name,
			category,
			state,
			shortage: shortageOf(product),
		});
	}

	/**
	 * The new name brings its category and its state, unless nobody knows it, or a member chose those of the item:
	 * what the household files apart from the dictionary is such a choice.
	 */
	renamed(name: string, locale: Locale, products: Pick<PantryProduct, 'name' | 'category'>[]) {
		const usual = fileProduct(this.name, locale, []) ?? { category: 'other', state: defaultState('other') };
		const isChosen = usual.category !== this.category || usual.state !== this.state;
		const filed = isChosen ? null : fileProduct(name, locale, products);

		return new ShoppingItem({
			...this.props,
			name: capitalize(name),
			...(filed && { category: filed.category, state: filed.state }),
		});
	}

	/**
	 * Asked for again: it leaves the basket, and gets a quantity if it had none.
	 */
	backToList(wanted: Amount | null = null) {
		return this.#asked('member', { wanted: this.props.wanted ?? wanted, taken: null });
	}

	/**
	 * What was declined comes back as it was before.
	 */
	broughtBack(
		{ wanted, taken, askedBy }: Pick<RemovedShoppingItem, 'wanted' | 'taken' | 'askedBy'>,
		isAnswered: boolean,
	) {
		const { need } = this.props;

		return new ShoppingItem({ ...this.props, wanted, taken, askedBy, need: need && { ...need, isAnswered } });
	}

	/**
	 * The product ran out: it is to buy again, even for no recipe.
	 */
	ranOut() {
		return this.#asked(this.props.askedBy ?? 'pantry', {});
	}

	/**
	 * What is left of it once stock came in, or null when it leaves the list. A correction that covers only a part of what
	 * a member asked for changes nothing: it may put right an old mistake.
	 */
	afterRestock(ingredient: Ingredient, added: number, reason: RestockReason): ShoppingItem | null {
		const { taken, askedBy, wanted } = this.props;

		if (taken || !askedBy) {
			return this;
		}

		if (askedBy === 'pantry') {
			return ingredient.isLow ? this : this.#noLongerAsked();
		}

		if (reason === 'undo') {
			return this;
		}

		if (!wanted) {
			return reason === 'purchase' ? this.#noLongerAsked() : this;
		}

		const expected = quantityInUnit(wanted, ingredient.unit, ingredient.lastPack);

		if (expected === null) {
			return this;
		}

		if (added >= expected) {
			return this.#noLongerAsked();
		}

		const left = roundQuantity(wanted.quantity * (1 - added / expected));

		return reason === 'purchase' ? new ShoppingItem({ ...this.props, wanted: { ...wanted, quantity: left } }) : this;
	}

	/**
	 * Nobody asked for it but the recipes: it leaves the list with them.
	 */
	neededOnly(amount: Amount | null) {
		return new ShoppingItem({ ...this.props, askedBy: null }).needing(amount);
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
			askedBy: null,
			wanted: null,
			taken: null,
			need: need && { ...need, isAnswered: true },
		});
	}

	#noLongerAsked() {
		return this.props.need ? new ShoppingItem({ ...this.props, askedBy: null, wanted: null }) : null;
	}

	#asked(askedBy: Asker, changes: Partial<ShoppingItemProperties>) {
		const { need } = this.props;

		return new ShoppingItem({
			...this.props,
			askedBy,
			need: need && { ...need, isAnswered: false },
			...changes,
		});
	}

	/**
	 * The pantry decides the category and state of a linked item.
	 */
	with({ wanted, taken, ...details }: ShoppingItemChanges) {
		const { category = this.props.category, state } = this.props.ingredientId === null ? details : {};
		const { need } = this.props;

		return new ShoppingItem({
			...this.props,
			wanted: wanted === undefined ? this.props.wanted : wanted,
			askedBy: wanted ? 'member' : this.props.askedBy,
			need: need && { ...need, isAnswered: wanted === undefined ? need.isAnswered : wanted !== null },
			taken: taken === undefined ? this.props.taken : taken,
			category,
			state: stateOf(category, state ?? (category === this.props.category ? this.props.state : undefined)),
		});
	}
}
