import { useRouter } from '@adonisjs/inertia/react';
import {
	Autocomplete,
	AutocompleteContent,
	AutocompleteInput,
	AutocompleteItem,
	AutocompleteList,
} from '@ui-sdk/react/autocomplete';
import { PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { normalizeText, plural } from '#utils/text';
import { Button } from '~/components/ui/button';
import { useHousehold } from '~/households/use_household';
import { type Catalog, type CommonProduct } from '~/inventory/catalog';
import { CategoryMark } from '~/inventory/category_mark';
import { search } from '~/search';
import { purchaseLabel } from '~/shopping/purchase_label';
import { type PantryProduct, type ShoppingItem } from '~/shopping/types';

interface AddItemFormProps {
	items: ShoppingItem[];
	pantry: PantryProduct[];
	commonProducts: CommonProduct[];
	catalog: Catalog;
}

type Suggestion = Pick<CommonProduct, 'name' | 'category' | 'state'> & { note: string };

/**
 * The list first, then the pantry, then what everyone buys, each product
 * once. Frozen peas of the pantry are not the fresh ones of the list.
 */
function suggestionsFor({ items, pantry, commonProducts, catalog }: AddItemFormProps): Suggestion[] {
	const listed = items.map(({ name, category, state, isInBasket }) => ({
		name,
		category,
		state,
		note: isInBasket ? 'Dans le panier' : 'Dans la liste',
	}));

	const stocked = pantry
		.filter(({ name, state }) => listed.every((item) => item.state !== state || item.name !== name))
		.map(({ name, category, state, quantity, unit }) => ({
			name,
			category,
			state,
			note: quantity > 0 ? `Reste ${purchaseLabel(quantity, unit, catalog)}` : '',
		}));

	const known = new Set([...listed, ...stocked].map(({ name }) => normalizeText(name)));

	const common = commonProducts
		.filter(({ name }) => !known.has(normalizeText(name)))
		.map((product) => ({ ...product, note: '' }));

	return [...listed, ...stocked, ...common];
}

function suggestionId({ name, state }: Suggestion) {
	return `${name}:${state}`;
}

export function AddItemForm(props: AddItemFormProps) {
	const household = useHousehold();
	const router = useRouter();
	const [name, setName] = useState('');
	const [field, setField] = useState<HTMLDivElement | null>(null);

	const suggestions = name.trim()
		? search(suggestionsFor(props), name, (suggestion) => [suggestion.name]).slice(0, 5)
		: [];

	/**
	 * The field empties at once, ready for the next item, and gets back a name
	 * the server did not take.
	 */
	function add(item: { name: string; state?: string }) {
		let isAdded = false;
		setName('');
		router.visit(
			{ route: 'shopping.store', routeParams: { household: household.id } },
			{
				preserveScroll: true,
				preserveState: true,
				async: true,
				data: item,
				onSuccess: (page) => {
					isAdded = !page.flash.error;
				},
				onFinish: () => {
					if (!isAdded) {
						setName((current) => current || item.name);
					}
				},
			},
		);
	}

	function change(value: string, picked?: string) {
		const suggestion = suggestions.find((candidate) => suggestionId(candidate) === picked);

		if (suggestion) {
			add({ name: suggestion.name, state: suggestion.state });
		} else {
			setName(value);
		}
	}

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();

				if (name.trim()) {
					add({ name });
				}
			}}
			className="relative flex h-12 items-center rounded-xl border border-input bg-card shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 lg:w-md"
		>
			<Autocomplete
				filter={false}
				value={name}
				onValueChange={(value, { item }) => change(value, item?.value)}
				announcement={() => plural(suggestions.length, 'suggestion')}
			>
				<div ref={setField} className="flex h-full min-w-0 flex-1 items-center">
					<AutocompleteInput
						aria-label="Ajouter un article"
						placeholder="Ajouter un article"
						enterKeyHint="done"
						maxLength={100}
						className="h-full min-w-0 flex-1 rounded-xl bg-transparent pl-4 text-[17px] outline-none placeholder:text-muted-foreground"
					/>
					<Button type="submit" size="icon" aria-label="Ajouter" className="mr-1.5 rounded-lg">
						<PlusIcon className="size-5" />
					</Button>
				</div>
				{suggestions.length > 0 && (
					<AutocompleteContent
						anchor={field}
						sideOffset={6}
						className="w-(--anchor-width) rounded-lg bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-foreground/10"
					>
						<AutocompleteList>
							{suggestions.map((suggestion) => (
								<AutocompleteItem
									key={suggestionId(suggestion)}
									value={suggestionId(suggestion)}
									label={suggestion.name}
									className="flex h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-base outline-none data-highlighted:bg-accent lg:h-10 lg:text-sm"
								>
									<CategoryMark category={suggestion.category} className="size-7" />
									<span className="min-w-0 flex-1 truncate font-semibold">{suggestion.name}</span>
									<span className="text-xs text-muted-foreground">{suggestion.note}</span>
								</AutocompleteItem>
							))}
						</AutocompleteList>
					</AutocompleteContent>
				)}
			</Autocomplete>
		</form>
	);
}
