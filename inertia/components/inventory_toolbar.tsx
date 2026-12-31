import { SearchIcon, SlidersHorizontalIcon, XIcon } from 'lucide-react';
import { useState } from 'react';
import { CatalogSelect } from '~/components/catalog_select';
import { DialogSheet, DialogSheetContent } from '~/components/dialog_sheet';
import { categoryIcon, stateIcon } from '~/components/option_icons';
import { SearchShortcut } from '~/components/search_shortcut';
import { Button } from '~/components/ui/button';
import { DialogHeader, DialogTitle, DialogTrigger } from '~/components/ui/dialog';
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group';
import { ToggleGroup, ToggleGroupItem } from '~/components/ui/toggle-group';
import { type Catalog, type Ingredient } from '~/lib/catalog';
import { useCatalogOptions } from '~/lib/catalog_options';
import { useTranslate } from '~/lib/translate';
import { type InventoryFilters, type SortField } from '~/lib/use_inventory_filter';
import { useInventorySettings } from '~/lib/use_inventory_settings';

type Flag = 'expiringOnly' | 'perishableOnly' | 'lowStockOnly';

const SORT_FIELDS: SortField[] = ['name', 'expiry', 'quantity', 'category', 'updatedAt'];

interface InventoryToolbarProps {
	ingredients: Ingredient[];
	catalog: Catalog;
	filters: InventoryFilters;
	sort: SortField;
	hasActiveFilters: boolean;
	onUpdateFilters: (changes: Partial<InventoryFilters>) => void;
	onSort: (sort: SortField) => void;
	onResetFilters: () => void;
}

export function InventoryToolbar({
	ingredients,
	catalog,
	filters,
	sort,
	hasActiveFilters,
	onUpdateFilters,
	onSort,
	onResetFilters,
}: InventoryToolbarProps) {
	const settings = useInventorySettings();
	const t = useTranslate();
	const options = useCatalogOptions(catalog);
	const [searchBox, setSearchBox] = useState<HTMLInputElement | null>(null);

	const flags: { value: Flag; label: string; count: number }[] = [
		...(settings.tracksExpiry
			? [
					{
						value: 'expiringOnly' as const,
						label: t('inventory.expiring'),
						count: ingredients.filter((ingredient) => ingredient.isUrgent).length,
					},
					{
						value: 'perishableOnly' as const,
						label: t('inventory.perishable'),
						count: ingredients.filter((ingredient) => ingredient.isPerishable).length,
					},
				]
			: []),
		{
			value: 'lowStockOnly',
			label: t('inventory.low_stock'),
			count: ingredients.filter((ingredient) => ingredient.isLowStock).length,
		},
	];

	const selects = (
		<>
			<CatalogSelect
				options={options.categories.filter(
					({ value }) => value === filters.category || ingredients.some((ingredient) => ingredient.category === value),
				)}
				value={filters.category}
				icon={categoryIcon}
				allLabel={t('inventory.all_categories')}
				ariaLabel={t('common.category')}
				triggerClassName="w-full bg-card"
				onValueChange={(category) => onUpdateFilters({ category })}
			/>
			<CatalogSelect
				options={options.states}
				value={filters.state}
				icon={stateIcon}
				allLabel={t('inventory.all_states')}
				ariaLabel={t('common.state')}
				triggerClassName="w-full bg-card"
				onValueChange={(state) => onUpdateFilters({ state })}
			/>
			<CatalogSelect
				options={SORT_FIELDS.flatMap((value) =>
					value === 'expiry' && !settings.tracksExpiry ? [] : [{ value, label: t(`inventory.sort.${value}`) }],
				)}
				value={sort}
				ariaLabel={t('common.sort')}
				triggerClassName="w-full bg-card"
				onValueChange={onSort}
			/>
		</>
	);

	return (
		<div className="flex flex-col gap-3">
			<div className="flex gap-2 sm:grid sm:grid-cols-3 lg:grid-cols-[minmax(0,1fr)_15.5rem_13.5rem_10rem]">
				<InputGroup className="flex-1 bg-card sm:col-span-full lg:col-span-1">
					<InputGroupAddon align="inline-start">
						<SearchIcon />
					</InputGroupAddon>
					<InputGroupInput
						ref={setSearchBox}
						type="search"
						aria-label={t('inventory.search')}
						placeholder={t('inventory.search')}
						value={filters.search}
						onChange={(event) => onUpdateFilters({ search: event.target.value })}
					/>
				</InputGroup>
				<div className="hidden sm:contents">{selects}</div>
				<DialogSheet>
					<DialogTrigger
						render={
							<Button variant="outline" size="icon" aria-label={t('inventory.filters')} className="bg-card sm:hidden">
								<SlidersHorizontalIcon />
							</Button>
						}
					/>
					<DialogSheetContent>
						<DialogHeader>
							<DialogTitle className="text-xl font-extrabold">{t('inventory.filters')}</DialogTitle>
						</DialogHeader>
						<div className="flex flex-col gap-3">{selects}</div>
					</DialogSheetContent>
				</DialogSheet>
			</div>

			<div className="-mx-4 flex [scrollbar-width:none] items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
				<ToggleGroup
					multiple
					variant="outline"
					aria-label={t('inventory.quick_filters')}
					value={flags.flatMap((flag) => (filters[flag.value] ? [flag.value] : []))}
					onValueChange={(pressed) =>
						onUpdateFilters(Object.fromEntries(flags.map((flag) => [flag.value, pressed.includes(flag.value)])))
					}
				>
					{flags.map((flag) => (
						<ToggleGroupItem
							key={flag.value}
							value={flag.value}
							className="rounded-full bg-card pr-1.5 pl-3.5 font-semibold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:bg-primary/90 aria-pressed:hover:text-primary-foreground"
						>
							{flag.label}
							<span className="inline-grid h-5.5 min-w-5.5 place-items-center rounded-full bg-muted px-1.5 text-xs font-bold text-muted-foreground tabular-nums in-aria-pressed:bg-primary-foreground/20 in-aria-pressed:text-primary-foreground">
								{flag.count}
							</span>
						</ToggleGroupItem>
					))}
				</ToggleGroup>
				{hasActiveFilters && (
					<Button variant="ghost" onClick={onResetFilters} className="shrink-0">
						<XIcon data-icon="inline-start" />
						{t('inventory.reset')}
					</Button>
				)}
			</div>
			<SearchShortcut searchBox={searchBox} label={t('inventory.search')} />
		</div>
	);
}
