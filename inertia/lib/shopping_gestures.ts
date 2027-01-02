import { type PageProps, type SharedPageProps } from '@inertiajs/core';
import { capitalize, normalizeText } from '#core/text';
import { type Data } from '@generated/data';
import { type Amount } from '~/lib/amount_choice';
import { type Catalog, type CommonProduct } from '~/lib/catalog';
import { type Gesture, type Page } from '~/lib/offline_rules';
import { type PantryProduct, type ShoppingItem } from '~/lib/shopping_types';
import { withItemChanged, withItemPlaced, withItemRemoved } from './optimistic.js';

/**
 * The props of the shopping list the gestures read.
 */
interface ShoppingList {
	household: { id: string };
	items: ShoppingItem[];
	pantry: PantryProduct[];
	commonProducts: CommonProduct[];
	catalog: Catalog;
}

type Changes = Partial<PageProps> & { flash?: Partial<Data.FlashMessages> };

type AskedItem = Pick<ShoppingItem, 'name'> &
	Partial<Pick<ShoppingItem, 'category' | 'state' | 'taken'>> & { wanted?: Amount | null };

/**
 * What the browser sends for each gesture.
 */
interface ShoppingGestures {
	'shopping.store': AskedItem;
	'shopping.restore': AskedItem;
	'shopping.update': Partial<Pick<ShoppingItem, 'name' | 'wanted' | 'taken' | 'category' | 'state'>>;
	'shopping.move': { aisle: ShoppingItem['aisle']; previousId: string | null };
	'shopping.destroy': Record<string, never>;
}

/**
 * An effect shows the gesture itself: what the server derives from it comes with its answer.
 */
type Effects = {
	[Route in keyof ShoppingGestures]: (
		list: ShoppingList & PageProps,
		gesture: { id: string; params: Record<string, string>; data: ShoppingGestures[Route] },
	) => Changes;
};

const ONE_PIECE: Amount = { quantity: 1, unit: 'piece', container: null, size: null };

function isAsked({ name, state }: AskedItem, product: { name: string; state: string }) {
	return normalizeText(name) === normalizeText(product.name) && (!state || state === product.state);
}

function newItem({ pantry, commonProducts, catalog }: ShoppingList, id: string, asked: AskedItem): ShoppingItem {
	const stocked = pantry.find((product) => isAsked(asked, product));

	const common = commonProducts.find(({ name, aliases, state }) =>
		[name, ...aliases].some((known) => isAsked(asked, { name: known, state })),
	);

	const { category, state } = { category: 'other' as const, state: 'fresh' as const, ...common, ...asked, ...stocked };
	const { quantity, unit, container, size } = common ?? ONE_PIECE;

	return {
		id,
		ingredientId: stocked?.id ?? null,
		name: stocked?.name ?? capitalize(asked.name),
		category,
		state,
		aisle: catalog.categories.find(({ value }) => value === category)?.aisles[state] ?? 'other',
		wanted: asked.wanted ?? { quantity, unit, container, size },
		taken: asked.taken ?? null,
		isNeeded: false,
		isHousehold: !stocked && category === 'household',
		stock: [],
	};
}

/**
 * An item asked for again keeps its place and leaves the basket, as on the server.
 */
function withAsked(list: ShoppingList & PageProps, id: string, asked: AskedItem) {
	const listed = list.items.find((item) => isAsked(asked, item));

	if (listed) {
		return { item: listed, ...withItemChanged('items', listed.id, (item) => ({ ...item, taken: null }))(list) };
	}

	const item = newItem(list, id, asked);

	return { item, items: [...list.items, item] };
}

const EFFECTS: Effects = {
	'shopping.store': (list, { id, data }) => {
		const { item, items } = withAsked(list, id, data);

		return {
			items,
			flash: { listed: { id: item.id, name: item.name, ingredientId: item.ingredientId, isAdded: item.id === id } },
		};
	},

	'shopping.restore': (list, { id, data }) => ({ items: withAsked(list, id, data).items }),

	'shopping.update': (list, { params, data }) =>
		withItemChanged('items', params.id, (item) => ({ ...item, ...data, category: data.category ?? item.category }))(
			list,
		),

	'shopping.move': (list, { params, data }) => withItemPlaced(params.id, data.aisle, data.previousId)(list),

	'shopping.destroy': (list, { params }) => {
		const removed = list.items.find(({ id }) => id === params.id);

		return {
			...withItemRemoved('items', params.id)(list),
			flash: removed && {
				unlisted: {
					ingredientId: removed.ingredientId,
					name: removed.name,
					wanted: removed.wanted,
					taken: removed.taken,
					askedBy: 'member',
					isAnswered: false,
					category: removed.category,
					state: removed.state,
					createdAt: new Date().toISOString(),
				},
			},
		};
	},
};

function listIn(props: PageProps) {
	// SAFETY: Only the props of the shopping list come here.
	return props as PageProps & ShoppingList;
}

export function changesOf(props: PageProps, { id, route, params, data }: Omit<Gesture, 'method' | 'url'>) {
	if (!Object.hasOwn(EFFECTS, route)) {
		return null;
	}

	const list = listIn(props);
	// SAFETY: The browser only sends to these routes the data `ShoppingGestures` gives them.
	const effect = EFFECTS[route as keyof Effects] as (list: ShoppingList, gesture: Partial<Gesture>) => Changes;

	return params.household === list.household.id ? effect(list, { id, params, data }) : {};
}

/**
 * The server may have joined a new item to one of another member: its name tells which one it became.
 */
export function nameIn(props: PageProps, { route, data }: Gesture) {
	if (route !== 'shopping.store' && route !== 'shopping.restore') {
		return undefined;
	}

	// SAFETY: Both routes get the name of an item.
	const asked = data as AskedItem;

	return listIn(props).items.find((item) => isAsked(asked, item))?.id;
}

export function refusalIn(page: Page | null, { translations }: SharedPageProps) {
	return page
		? [page.flash.error, ...Object.values(page.props.errors)].find(Boolean)
		: translations['layout.refused_offline'];
}
