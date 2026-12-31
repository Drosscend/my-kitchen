import { ArrowDownIcon, ArrowUpIcon, PackageOpenIcon, PlusIcon } from 'lucide-react';
import { InventoryRow } from '~/components/inventory_row';
import { Button } from '~/components/ui/button';
import { Empty, EmptyContent, EmptyHeader, EmptyMedia, EmptyTitle } from '~/components/ui/empty';
import { type Catalog, type Ingredient } from '~/lib/catalog';
import { useTranslate } from '~/lib/translate';
import { type InventorySort, type SortField } from '~/lib/use_inventory_filter';
import { useInventorySettings } from '~/lib/use_inventory_settings';

interface InventoryListProps {
	ingredients: Ingredient[];
	sort: InventorySort;
	onSort: (field: SortField) => void;
	showsPrices: boolean;
	total: number;
	catalog: Catalog;
	onAdd: () => void;
}

export function InventoryList({ ingredients, sort, onSort, showsPrices, total, catalog, onAdd }: InventoryListProps) {
	const settings = useInventorySettings();
	const t = useTranslate();

	const columns: { field: SortField; heading: string }[] = [
		{ field: 'name', heading: t('common.name') },
		{ field: 'quantity', heading: t('common.quantity') },
		{ field: 'unit', heading: t('common.unit') },
		{ field: 'category', heading: t('common.category') },
		{ field: 'state', heading: t('common.state') },
		...(settings.tracksExpiry ? [{ field: 'expiry' as const, heading: t('expiry.label') }] : []),
		...(showsPrices ? [{ field: 'price' as const, heading: t('prices.column') }] : []),
	];

	const SortIcon = sort.isDescending ? ArrowDownIcon : ArrowUpIcon;

	if (ingredients.length === 0) {
		return (
			<Empty className="rounded-xl border bg-card">
				<EmptyHeader>
					<EmptyMedia variant="icon">
						<PackageOpenIcon />
					</EmptyMedia>
					<EmptyTitle>{total === 0 ? t('inventory.empty') : t('inventory.no_match')}</EmptyTitle>
				</EmptyHeader>
				{total === 0 && (
					<EmptyContent>
						<Button onClick={onAdd}>
							<PlusIcon data-icon="inline-start" />
							{t('inventory.add')}
						</Button>
					</EmptyContent>
				)}
			</Empty>
		);
	}

	return (
		<div
			data-prices={showsPrices || undefined}
			data-undated={settings.tracksExpiry ? undefined : ''}
			className="mb-2.5 overflow-hidden rounded-xl bg-card paper-stack [--row-columns:minmax(0,1fr)_8.5rem_4.5rem_10.5rem_10rem_8rem_2.25rem] data-undated:[--row-columns:minmax(0,1fr)_8.5rem_8.5rem_11rem_10rem_2.25rem] min-[75rem]:[--row-columns:minmax(0,1fr)_8.5rem_8.5rem_11rem_10rem_8rem_2.25rem] min-[75rem]:data-prices:[--row-columns:minmax(0,1fr)_8.5rem_6rem_10.5rem_10rem_8rem_8rem_2.25rem] min-[75rem]:data-prices:data-undated:[--row-columns:minmax(0,1fr)_8.5rem_8.5rem_11rem_10rem_8rem_2.25rem]"
		>
			<fieldset
				aria-label={t('common.sort')}
				className="hidden border-b-[1.5px] px-5 text-xs font-semibold text-muted-foreground lg:grid lg:grid-cols-(--row-columns) lg:items-center lg:gap-x-2 xl:gap-x-4"
			>
				{columns.map(({ field, heading }) => (
					<button
						key={field}
						type="button"
						data-field={field}
						aria-pressed={sort.field === field}
						onClick={() => onSort(field)}
						className="flex cursor-pointer items-center gap-1 justify-self-start rounded-sm py-2.75 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:text-foreground data-[field=price]:hidden min-[75rem]:data-[field=price]:flex"
					>
						{heading}
						{sort.field === field && (
							<>
								<SortIcon className="size-3 shrink-0" />
								<span className="sr-only">{t(sort.isDescending ? 'common.descending' : 'common.ascending')}</span>
							</>
						)}
					</button>
				))}
			</fieldset>
			<ul className="divide-y divide-dashed">
				{ingredients.map((ingredient) => (
					<InventoryRow key={ingredient.id} ingredient={ingredient} showsPrices={showsPrices} catalog={catalog} />
				))}
			</ul>
		</div>
	);
}
