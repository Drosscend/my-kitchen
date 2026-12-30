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
import { normalizeText } from '#core/text';
import { CategoryMark } from '~/components/category_mark';
import { Button } from '~/components/ui/button';
import { type CommonProduct } from '~/lib/catalog';
import { useQuantityFormat } from '~/lib/quantities';
import { search } from '~/lib/search';
import { type PantryProduct, type ShoppingItem } from '~/lib/shopping_types';
import { type Translate, useTranslate } from '~/lib/translate';
import { useHousehold } from '~/lib/use_household';

interface AddItemFormProps {
	items: ShoppingItem[];
	pantry: PantryProduct[];
	commonProducts: CommonProduct[];
}

type Suggestion = Pick<CommonProduct, 'name' | 'category' | 'state'> & { note: string };

/**
 * Frozen peas of the pantry are not the fresh ones of the list.
 */
function suggestionsFor(
	{ items, pantry, commonProducts }: AddItemFormProps,
	format: ReturnType<typeof useQuantityFormat>,
	t: Translate,
): Suggestion[] {
	const listed = items.map(({ name, category, state, taken }) => ({
		name,
		category,
		state,
		note: t(taken ? 'shopping.in_basket' : 'shopping.listed'),
	}));

	const stocked = pantry
		.filter(({ name, state }) => listed.every((item) => item.state !== state || item.name !== name))
		.map(({ name, category, state, quantity, unit }) => ({
			name,
			category,
			state,
			note: quantity > 0 ? t('shopping.left', { amount: format.inStock({ quantity, unit }) }) : '',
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
	const t = useTranslate();
	const household = useHousehold();
	const router = useRouter();
	const format = useQuantityFormat();
	const [name, setName] = useState('');
	const [field, setField] = useState<HTMLDivElement | null>(null);

	const suggestions = name.trim()
		? search(suggestionsFor(props, format, t), name, (suggestion) => [suggestion.name]).slice(0, 5)
		: [];

	/**
	 * The field empties at once, ready for the next item, and gets back a name the server did not take.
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
			className="relative flex h-12 min-w-0 flex-1 items-center rounded-xl border border-input bg-card shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 lg:w-md lg:flex-none"
		>
			<Autocomplete
				filter={false}
				value={name}
				onValueChange={(value, { item }) => change(value, item?.value)}
				announcement={() => t('common.suggestion_count', { count: suggestions.length })}
			>
				<div ref={setField} className="flex h-full min-w-0 flex-1 items-center">
					<AutocompleteInput
						aria-label={t('shopping.add_item')}
						placeholder={t('shopping.add_item')}
						enterKeyHint="done"
						maxLength={100}
						className="h-full min-w-0 flex-1 rounded-xl bg-transparent pl-4 text-[17px] outline-none placeholder:text-muted-foreground"
					/>
					<Button type="submit" size="icon" aria-label={t('common.add')} className="mr-1.5 rounded-lg">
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
