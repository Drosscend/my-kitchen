import { PackageOpenIcon, PlusIcon } from 'lucide-react';
import { InventoryRow } from '~/components/inventory_row';
import { Button } from '~/components/ui/button';
import { Empty, EmptyContent, EmptyHeader, EmptyMedia, EmptyTitle } from '~/components/ui/empty';
import { type Catalog, type Ingredient } from '~/lib/catalog';
import { useTranslate } from '~/lib/translate';
import { useInventorySettings } from '~/lib/use_inventory_settings';

interface InventoryListProps {
	ingredients: Ingredient[];
	showsPrices: boolean;
	total: number;
	catalog: Catalog;
	onAdd: () => void;
}

const COLUMNS = ['common.name', 'common.quantity', 'common.unit', 'common.category', 'common.state'];

export function InventoryList({ ingredients, showsPrices, total, catalog, onAdd }: InventoryListProps) {
	const settings = useInventorySettings();
	const t = useTranslate();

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
			className="mb-2.5 overflow-hidden rounded-xl bg-card paper-stack [--row-columns:minmax(0,1fr)_8.5rem_4.5rem_10.5rem_10rem_8rem_2.25rem] data-undated:[--row-columns:minmax(0,1fr)_8.5rem_6rem_11rem_10rem_2.25rem] min-[75rem]:data-prices:[--row-columns:minmax(0,1fr)_8.5rem_5rem_10.5rem_10rem_8rem_8rem_2.25rem] min-[75rem]:data-prices:data-undated:[--row-columns:minmax(0,1fr)_8.5rem_6rem_11rem_10rem_8rem_2.25rem] xl:[--row-columns:minmax(0,1fr)_8.5rem_6rem_11rem_10rem_8rem_2.25rem]"
		>
			<div
				aria-hidden
				className="hidden border-b-[1.5px] px-5 py-2.75 text-xs font-semibold text-muted-foreground lg:grid lg:grid-cols-(--row-columns) lg:items-center lg:gap-x-2 xl:gap-x-4"
			>
				{COLUMNS.map((column) => (
					<span key={column}>{t(column)}</span>
				))}
				{settings.tracksExpiry && <span>{t('expiry.label')}</span>}
				{showsPrices && <span className="hidden min-[75rem]:block">{t('prices.column')}</span>}
			</div>
			<ul className="divide-y divide-dashed">
				{ingredients.map((ingredient) => (
					<InventoryRow key={ingredient.id} ingredient={ingredient} showsPrices={showsPrices} catalog={catalog} />
				))}
			</ul>
		</div>
	);
}
